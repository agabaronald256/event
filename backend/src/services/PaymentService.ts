import { db } from '../utils/db';
import { User, Event, Order, Ticket } from '../models';
import { PaymentAdapter, PaymentInitParams, PaymentInitResult, VerifiedPayment } from '../payments/types';
import { FlutterwaveAdapter } from '../payments/flutterwaveAdapter';
import { currencyService } from '../utils/currencyService';
import EscrowService from './EscrowService';
import { MonitoringService } from './MonitoringService';
import { getLogger } from '../utils/logger';

const log = getLogger('PaymentService.ts');

interface InitiatePaymentParams {
  eventId: string;
  userId: string;
  customerInfo: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
  tickets: {
    ticketType: string;
    quantity: number;
  }[];
  currency: string;
  paymentMethod: 'card' | 'mobile_money' | 'bank_transfer';
}

interface PaymentCompletionResult {
  success: boolean;
  message: string;
  tickets?: Ticket[];
  orderId?: string;
  order?: Order;
}

class PaymentService {
  private adapter: PaymentAdapter;
  private escrowService: EscrowService;
  private monitoringService: MonitoringService;

  constructor() {
    const secretKey = process.env.FLUTTERWAVE_SECRET_KEY || '';
    const webhookSecret = process.env.FLUTTERWAVE_WEBHOOK_SECRET;
    const publicKey = process.env.FLUTTERWAVE_PUBLIC_KEY;
    const mode = (process.env.FLUTTERWAVE_MODE as 'test' | 'live') || 'test';

    this.adapter = new FlutterwaveAdapter(secretKey, webhookSecret, publicKey, mode);
    this.escrowService = new EscrowService();
    this.monitoringService = new MonitoringService();
  }

  async initiatePayment(params: InitiatePaymentParams): Promise<PaymentInitResult> {
    const event = await db.findById<Event>('events', params.eventId);
    if (!event) {
      throw new Error('Event not found');
    }

    if (event.status !== 'published') {
      throw new Error('Event is not available for ticket purchase');
    }

    for (const ticket of params.tickets) {
      const ticketType = event.ticket_types.find(t => t.name === ticket.ticketType);
      if (!ticketType) {
        throw new Error(`Ticket type ${ticket.ticketType} not found`);
      }

      const available = ticketType.quantity - ticketType.sold;
      if (ticket.quantity > available) {
        throw new Error(`Only ${available} tickets available for ${ticket.ticketType}`);
      }
    }

    const subtotalUGX = params.tickets.reduce((sum, ticket) => {
      const ticketType = event.ticket_types.find(t => t.name === ticket.ticketType)!;
      return sum + (ticketType.price * ticket.quantity);
    }, 0);

    const feesUGX = Math.round(subtotalUGX * 0.05);
    const totalUGX = subtotalUGX + feesUGX;

    let amount = totalUGX;
    let exchangeRate = 1;

    if (params.currency !== 'UGX') {
      amount = await currencyService.convertAmount(totalUGX, 'UGX', params.currency);
      const rates = await currencyService.getExchangeRates('UGX');
      exchangeRate = rates.rates[params.currency] || 1;
    }

    const order = await db.create<Order>('orders', {
      event_id: params.eventId,
      user_id: params.userId,
      customer_info: params.customerInfo,
      tickets: params.tickets.map(t => {
        const type = event.ticket_types.find(tt => tt.name === t.ticketType)!;
        return { ticketType: t.ticketType, quantity: t.quantity, price: type.price, name: type.name };
      }),
      subtotal: subtotalUGX,
      fees: feesUGX,
      total: totalUGX,
      currency: params.currency,
      exchange_rate: exchangeRate,
      payment_method: params.paymentMethod,
      payment_status: 'pending',
      payment_gateway: 'flutterwave',
      status: 'pending',
      order_number: `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
      qr_codes: [],
      refund_amount: null,
      refund_reason: null,
      refunded_at: null
    });

    if (!order) {
      throw new Error('Failed to create order');
    }

    await db.create('payment_logs', {
      order_id: order.id,
      action: 'initiated',
      gateway: 'flutterwave',
      reference: order.order_number,
      amount,
      currency: params.currency,
      status: 'pending',
      gateway_response: {},
      error_message: null,
      ip_address: null,
      user_agent: null
    });

    const reference = `EVT-${Date.now()}-${order.id}`;

    const result = await this.adapter.initiate({
      reference,
      amount,
      currency: params.currency,
      redirectUrl: `${process.env.FRONTEND_URL}/payment/callback?ref=${reference}`,
      customer: {
        email: params.customerInfo.email,
        name: `${params.customerInfo.firstName} ${params.customerInfo.lastName}`,
        phonenumber: params.customerInfo.phone
      },
      meta: {
        eventId: params.eventId,
        tickets: params.tickets,
        userId: params.userId,
        orderId: order.id
      },
      title: 'Evince Events',
      description: `Tickets for ${event.title}`
    });

    await db.update('orders', order.id, { payment_id: reference });

    return result;
  }

  async verifyAndCompletePayment(reference: string): Promise<PaymentCompletionResult> {
    const verified = await this.adapter.verify(reference);

    await db.create('payment_logs', {
      order_id: verified.meta.orderId,
      action: 'verified',
      gateway: 'flutterwave',
      reference,
      amount: verified.amount,
      currency: verified.currency,
      status: verified.status,
      gateway_response: verified,
      error_message: null,
      ip_address: null,
      user_agent: null
    });

    if (verified.status !== 'successful') {
      return { success: false, message: 'Payment verification failed' };
    }

    const existingTickets = await db.find<Ticket>('tickets', { order_id: verified.meta.orderId });
    if (existingTickets.length > 0) {
      const order = await db.findById<Order>('orders', verified.meta.orderId);
      return {
        success: true,
        message: 'Payment already processed',
        tickets: existingTickets,
        orderId: verified.meta.orderId,
        order: order || undefined
      };
    }

    const order = await db.findById<Order>('orders', verified.meta.orderId);
    if (!order) {
      throw new Error('Order not found');
    }

    const eventId = verified.meta.eventId as string;
    if (!eventId) {
      throw new Error('Event ID missing from payment metadata');
    }
    const event = await db.findById<Event>('events', eventId);
    if (!event) {
      throw new Error('Event not found');
    }

    const updatedTicketTypes = event.ticket_types.map(t => {
      const idx = verified.meta.tickets.findIndex((vt: any) => vt.ticketType === t.name);
      if (idx !== -1) {
        return { ...t, sold: t.sold + verified.meta.tickets[idx].quantity };
      }
      return t;
    });
    await db.update('events', event.id, { ticket_types: updatedTicketTypes });

    const tickets = await this.createTickets(verified, order, event);

    await db.update('orders', order.id, {
      payment_status: 'completed',
      status: 'confirmed',
      payment_id: verified.providerPaymentId || reference
    });

    await this.escrowService.createEscrowTransaction(order, event);

    await db.create('payment_logs', {
      order_id: order.id,
      action: 'completed',
      gateway: 'flutterwave',
      reference,
      amount: verified.amount,
      currency: verified.currency,
      status: 'completed',
      gateway_response: verified,
      error_message: null,
      ip_address: null,
      user_agent: null
    });

    return {
      success: true,
      message: 'Payment completed successfully',
      tickets,
      orderId: verified.meta.orderId,
      order
    };
  }

  private async createTickets(
    payment: VerifiedPayment,
    order: Order,
    event: Event
  ): Promise<Ticket[]> {
    const tickets: Ticket[] = [];

    for (const ticketOrder of payment.meta.tickets) {
      for (let i = 0; i < ticketOrder.quantity; i++) {
        const ticketNumber = `TKT-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

        const qrData = {
          ticketNumber,
          eventId: payment.meta.eventId,
          eventTitle: event.title,
          userId: payment.meta.userId,
          ticketType: ticketOrder.ticketType,
          orderNumber: order.order_number,
          validationCode: Math.random().toString(36).substr(2, 10).toUpperCase()
        };

        const { default: QRCode } = await import('qrcode');
        const qrCode = await QRCode.toDataURL(JSON.stringify(qrData), {
          errorCorrectionLevel: 'H',
          type: 'image/png',
          width: 300,
          margin: 1
        });

        const orderTicket = order.tickets.find(t => t.ticketType === ticketOrder.ticketType);
        const ticketPrice = orderTicket?.price || 0;

        const ticket = await db.create<Ticket>('tickets', {
          event_id: payment.meta.eventId,
          user_id: payment.meta.userId,
          order_id: payment.meta.orderId,
          ticket_type: ticketOrder.ticketType,
          ticket_type_id: null,
          quantity: 1,
          total_price: ticketPrice,
          currency: order.currency,
          status: 'active',
          ticket_number: ticketNumber,
          qr_code: qrCode,
          check_in_data: { checkedIn: false },
          is_used: false,
          used_at: null,
          payment_id: payment.meta.orderId,
          customer_info: order.customer_info
        });

        if (ticket) {
          tickets.push(ticket);
        }
      }
    }

    return tickets;
  }

  async processWebhook(req: any): Promise<PaymentCompletionResult | null> {
    const verified = await this.adapter.processWebhook(req);

    if (!verified) {
      return null;
    }

    await db.create('payment_logs', {
      order_id: verified.meta.orderId,
      action: 'webhook_received',
      gateway: 'flutterwave',
      reference: verified.reference || '',
      amount: verified.amount,
      currency: verified.currency,
      status: verified.status,
      gateway_response: verified,
      error_message: null,
      ip_address: null,
      user_agent: null
    });

    if (verified.status !== 'successful') {
      return null;
    }

    const existingTickets = await db.find<Ticket>('tickets', { order_id: verified.meta.orderId });
    if (existingTickets.length > 0) {
      const order = await db.findById<Order>('orders', verified.meta.orderId);
      return {
        success: true,
        message: 'Payment already processed via webhook',
        tickets: existingTickets,
        orderId: verified.meta.orderId,
        order: order || undefined
      };
    }

    return await this.verifyAndCompletePayment(verified.reference || '');
  }

  calculateOrderTotal(
    ticketPrices: { ticketType: string; price: number; quantity: number }[],
    commissionRate: number = 0.035
  ): { subtotal: number; platformFee: number; processingFee: number; total: number } {
    const subtotal = ticketPrices.reduce((sum, ticket) => sum + (ticket.price * ticket.quantity), 0);
    const platformFee = Math.round(subtotal * commissionRate);
    const processingFee = Math.round(subtotal * 0.05);
    const total = subtotal + platformFee + processingFee;

    return { subtotal, platformFee, processingFee, total };
  }

  async getOrderPaymentDetails(orderId: string): Promise<{ order: Order; tickets: Ticket[]; event: Event }> {
    const order = await db.findById<Order>('orders', orderId, '*, event:event_id(*)');
    if (!order) {
      throw new Error('Order not found');
    }

    const tickets = await db.find<Ticket>('tickets', { order_id: orderId });
    const event = await db.findById<Event>('events', order.event_id);

    if (!event) {
      throw new Error('Event not found');
    }

    return { order, tickets, event };
  }

  async getPaymentLogs(orderId: string): Promise<any[]> {
    return db.find('payment_logs', { order_id: orderId }, { sort: { column: 'created_at', ascending: true } });
  }

  async processRefund(
    orderId: string,
    requesterId: string,
    amount?: number,
    reason?: string
  ): Promise<{ success: boolean; message: string; refundAmount?: number }> {
    const order = await db.findById<Order>('orders', orderId, '*, event:event_id(*)');
    if (!order) {
      throw new Error('Order not found');
    }

    if (order.payment_status === 'refunded') {
      throw new Error('Order has already been refunded');
    }

    if (order.payment_status !== 'completed') {
      throw new Error('Cannot refund an order that was not completed');
    }

    const event = await db.findById<Event>('events', order.event_id);
    if (!event) {
      throw new Error('Event not found');
    }

    const requester = await db.findById<User>('users', requesterId);
    if (!requester) {
      throw new Error('Requester not found');
    }

    const isOrganizer = event.organizer_id === requesterId;
    const isOwner = requester.role === 'owner';

    if (!isOrganizer && !isOwner) {
      throw new Error('Unauthorized: Only the event organizer or platform owner can issue refunds');
    }

    let refundAmount = amount || order.total;

    if (amount) {
      if (amount <= 0) {
        throw new Error('Refund amount must be greater than 0');
      }
      if (amount > order.total) {
        throw new Error('Refund amount cannot exceed order total');
      }
      if (order.refund_amount && order.refund_amount > 0) {
        const remainingAmount = order.total - order.refund_amount;
        if (amount > remainingAmount) {
          throw new Error(`Refund amount cannot exceed remaining balance of ${remainingAmount}`);
        }
      }
    }

    if (!order.payment_id) {
      throw new Error('Payment ID not found for order');
    }

    const refundResult = await this.adapter.refund(order.payment_id, refundAmount);

    if (!refundResult.success) {
      await db.create('payment_logs', {
        order_id: order.id,
        action: 'refunded',
        gateway: 'flutterwave',
        reference: order.payment_id,
        amount: refundAmount,
        currency: order.currency,
        status: 'failed',
        gateway_response: refundResult,
        error_message: 'Refund failed at gateway'
      });

      throw new Error('Refund failed at payment gateway. Please try again or contact support.');
    }

    const totalRefunded = (order.refund_amount || 0) + refundAmount;
    const isFullRefund = totalRefunded >= order.total;

    const orderUpdates: Record<string, any> = {
      refund_amount: totalRefunded,
      refund_reason: reason || 'Refund requested',
      refunded_at: new Date().toISOString()
    };

    if (isFullRefund) {
      orderUpdates.payment_status = 'refunded';
      orderUpdates.status = 'cancelled';
    }

    await db.update('orders', orderId, orderUpdates);

    if (isFullRefund) {
      await db.updateMany('tickets', { order_id: orderId }, { status: 'cancelled', is_used: false });

      const tickets = await db.find<Ticket>('tickets', { order_id: orderId });
      const updatedTicketTypes = event.ticket_types.map(t => {
        const count = tickets.filter(tk => tk.ticket_type === t.name).length;
        return { ...t, sold: Math.max(0, t.sold - count) };
      });
      await db.update('events', event.id, { ticket_types: updatedTicketTypes });
    }

    const escrowTransaction = await db.findOne<any>('escrow_transactions', { order_id: orderId });
    if (escrowTransaction && escrowTransaction.status === 'held') {
      await db.update('escrow_transactions', escrowTransaction.id, { status: 'refunded' });
    }

    await db.create('payment_logs', {
      order_id: order.id,
      action: 'refunded',
      gateway: 'flutterwave',
      reference: order.payment_id,
      amount: refundAmount,
      currency: order.currency,
      status: 'completed',
      gateway_response: refundResult,
      error_message: null,
      ip_address: null,
      user_agent: null
    });

    await this.sendRefundConfirmationEmail(order, refundAmount, isFullRefund);

    return {
      success: true,
      message: isFullRefund ? 'Full refund processed successfully' : 'Partial refund processed successfully',
      refundAmount
    };
  }

  private async sendRefundConfirmationEmail(
    order: Order,
    refundAmount: number,
    isFullRefund: boolean
  ): Promise<void> {
    try {
      const { EmailService } = await import('./EmailService');
      const emailService = new EmailService();

      const event = await db.findById<Event>('events', order.event_id);
      if (!event) {
        log.error('Event not found for refund email');
        return;
      }

      await emailService.sendEmail({
        to: order.customer_info.email,
        subject: `Refund Confirmation - ${event.title}`,
        template: 'refund-confirmation',
        data: {
          firstName: order.customer_info.firstName,
          eventTitle: event.title,
          orderNumber: order.order_number,
          refundAmount: refundAmount.toFixed(2),
          currency: order.currency,
          refundType: isFullRefund ? 'Full' : 'Partial',
          originalAmount: order.total.toFixed(2),
          refundReason: order.refund_reason || 'Refund requested',
          refundDate: new Date().toLocaleDateString()
        }
      });

      log.info(`Refund confirmation email sent to ${order.customer_info.email}`);
    } catch (error: any) {
      log.error('Failed to send refund confirmation email', { error: error.message });
    }
  }
}

export default PaymentService;
