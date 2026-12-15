import { db } from '../utils/db';
import { User, Event, Order, Ticket } from '../models';
import { PaymentAdapter, PaymentInitParams, PaymentInitResult, VerifiedPayment } from '../payments/types';
import { FlutterwaveAdapter } from '../payments/flutterwaveAdapter';
import { currencyService } from '../utils/currencyService';
import EscrowService from './EscrowService';
import { MonitoringService } from './MonitoringService';
import { getLogger } from '../utils/logger';
import { getFrontendUrl } from '../utils/frontendUrl';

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
    if (!process.env.FLUTTERWAVE_SECRET_KEY || !process.env.FLUTTERWAVE_PUBLIC_KEY || !process.env.FLUTTERWAVE_WEBHOOK_SECRET) {
      throw new Error('Payment provider is not configured');
    }
    const event = await db.findById<Event>('events', params.eventId);
    if (!event) {
      throw new Error('Event not found');
    }

    if (event.status !== 'published' || !event.is_approved) {
      throw new Error('Event is not available for ticket purchase');
    }

    if (!['UGX', 'USD', 'EUR', 'GBP', 'KES', 'TZS', 'RWF'].includes(params.currency)) {
      throw new Error('Unsupported payment currency');
    }

    if (!Array.isArray(params.tickets) || !params.tickets.length) throw new Error('No tickets selected');
    const requested = new Map<string, number>();
    for (const ticket of params.tickets) {
      if (!Number.isInteger(ticket.quantity) || ticket.quantity < 1 || ticket.quantity > 10) {
        throw new Error('Ticket quantities must be whole numbers between 1 and 10');
      }
      if (!ticket.ticketType) throw new Error('Ticket type is required');
      const total = (requested.get(ticket.ticketType) || 0) + ticket.quantity;
      if (total > 10) throw new Error('A maximum of 10 tickets per type can be purchased');
      requested.set(ticket.ticketType, total);
    }
    const requestedTickets = [...requested.entries()].map(([ticketType, quantity]) => ({ ticketType, quantity }));
    const rates = await currencyService.getExchangeRates('UGX');
    const exchangeRate = params.currency === 'UGX' ? 1 : Number(rates.rates[params.currency]);
    if (!exchangeRate || exchangeRate <= 0) throw new Error(`Exchange rate unavailable for ${params.currency}`);
    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const reference = `EVT-${Date.now()}-${orderNumber}`;

    const order = await db.transaction(async client => {
      const locked = await client.query<Event>('SELECT * FROM events WHERE id = $1 FOR UPDATE', [params.eventId]);
      const currentEvent = locked.rows[0];
      if (!currentEvent || currentEvent.status !== 'published' || !currentEvent.is_approved) throw new Error('Event is not available for ticket purchase');

      const activeReservations = await client.query<{ ticket_items: Array<{ ticketType: string; quantity: number }> }>(
        `SELECT ticket_items FROM ticket_reservations
         WHERE event_id = $1 AND status = 'active' AND expires_at > NOW()`, [params.eventId],
      );
      const reserved = new Map<string, number>();
      for (const reservation of activeReservations.rows) {
        for (const item of reservation.ticket_items || []) reserved.set(item.ticketType, (reserved.get(item.ticketType) || 0) + Number(item.quantity));
      }

      const ticketRows = requestedTickets.map(ticket => {
        const type = currentEvent.ticket_types.find(row => row.name === ticket.ticketType);
        if (!type || type.isActive === false) throw new Error(`Ticket type ${ticket.ticketType} is not available`);
        const remaining = type.quantity - type.sold - (reserved.get(ticket.ticketType) || 0);
        if (ticket.quantity > remaining) throw new Error(`Only ${Math.max(0, remaining)} tickets available for ${ticket.ticketType}`);
        return {
          ticketType: type.name,
          quantity: ticket.quantity,
          price: Math.round(Number(type.price) * exchangeRate * 100) / 100,
          name: type.name,
        };
      });
      const subtotalUGX = ticketRows.reduce((sum, ticket, index) => {
        const sourceType = currentEvent.ticket_types.find(row => row.name === ticket.ticketType)!;
        return sum + Number(sourceType.price) * requestedTickets[index].quantity;
      }, 0);
      const platformFeeUGX = Math.round(subtotalUGX * 0.035);
      const processingFeeUGX = Math.round(subtotalUGX * 0.029);
      const feesUGX = platformFeeUGX + processingFeeUGX;
      const totalUGX = subtotalUGX + feesUGX;
      const subtotal = Math.round(subtotalUGX * exchangeRate * 100) / 100;
      const fees = Math.round(feesUGX * exchangeRate * 100) / 100;
      const total = subtotal + fees;
      const amount = total;
      const inserted = await client.query<Order>(
        `INSERT INTO orders (event_id, user_id, customer_info, tickets, subtotal, fees, total,
         subtotal_ugx, fees_ugx, total_ugx, currency,
         exchange_rate, payment_method, payment_status, payment_gateway, status, order_number, qr_codes)
         VALUES ($1, $2, $3::jsonb, $4::jsonb, $5, $6, $7, $8, $9, $10, $11, $12, $13,
          'pending', 'flutterwave', 'pending', $14, '[]'::jsonb)
         RETURNING *`,
        [params.eventId, params.userId, JSON.stringify(params.customerInfo), JSON.stringify(ticketRows), subtotal, fees,
          total, subtotalUGX, feesUGX, totalUGX, params.currency, exchangeRate, params.paymentMethod, orderNumber],
      );
      const createdOrder = inserted.rows[0];
      await client.query(
        `INSERT INTO ticket_reservations (order_id, event_id, user_id, ticket_items, expires_at)
         VALUES ($1, $2, $3, $4::jsonb, NOW() + INTERVAL '20 minutes')`,
        [createdOrder.id, params.eventId, params.userId, JSON.stringify(ticketRows)],
      );
      await client.query('UPDATE orders SET payment_id = $2 WHERE id = $1', [createdOrder.id, reference]);
      await client.query(
        `INSERT INTO payment_logs (order_id, action, gateway, reference, amount, currency, status,
         gateway_response, error_message, ip_address, user_agent)
         VALUES ($1, 'initiated', 'flutterwave', $2, $3, $4, 'pending', '{}'::jsonb, NULL, NULL, NULL)`,
        [createdOrder.id, reference, amount, params.currency],
      );
      return { ...createdOrder, payment_id: reference, event: currentEvent, amount } as Order & { event: Event; amount: number };
    });

    try {
      const result = await this.adapter.initiate({
        reference,
        amount: order.amount,
        currency: params.currency,
        redirectUrl: (() => {
          const callback = new URL(getFrontendUrl('/payment/callback'));
          callback.searchParams.set('ref', reference);
          return callback.toString();
        })(),
        customer: {
          email: params.customerInfo.email,
          name: `${params.customerInfo.firstName} ${params.customerInfo.lastName}`,
          phonenumber: params.customerInfo.phone,
        },
        meta: { eventId: params.eventId, tickets: order.tickets, userId: params.userId, orderId: order.id },
        title: 'Evince Events',
        description: `Tickets for ${order.event.title}`,
      });
      await db.update('orders', order.id, { payment_id: reference });
      return result;
    } catch (error) {
      await db.update('orders', order.id, { payment_status: 'failed', status: 'cancelled' });
      await db.query("UPDATE ticket_reservations SET status = 'released', updated_at = NOW() WHERE order_id = $1", [order.id]);
      throw error;
    }
  }

  async verifyAndCompletePayment(reference: string): Promise<PaymentCompletionResult> {
    const verified = await this.adapter.verify(reference);
    return this.completeVerifiedPayment(verified, reference);
  }

  async completeVerifiedPayment(verified: VerifiedPayment, reference = verified.reference || '', expectedUserId?: string): Promise<PaymentCompletionResult> {
    if (verified.status !== 'successful') return { success: false, message: 'Payment verification failed' };
    const orderId = String(verified.meta.orderId || '');
    const eventId = String(verified.meta.eventId || '');
    const userId = String(verified.meta.userId || '');
    if (!orderId || !eventId || !userId) throw new Error('Payment metadata is incomplete');

    const initialOrder = await db.findById<Order>('orders', orderId);
    if (!initialOrder) throw new Error('Order not found');
    if (initialOrder.event_id !== eventId || initialOrder.user_id !== userId || (expectedUserId && initialOrder.user_id !== expectedUserId)) {
      throw new Error('Payment metadata does not match the order');
    }
    if (initialOrder.payment_status !== 'completed' && initialOrder.payment_id && initialOrder.payment_id !== verified.reference) {
      throw new Error('Payment reference does not match the order');
    }
    if (String(initialOrder.currency || 'UGX').toUpperCase() !== String(verified.currency).toUpperCase()) throw new Error('Payment currency does not match the order');
    // `orders.total` is stored in the currency charged by the gateway. The
    // UGX equivalent is retained separately in `total_ugx` for reporting.
    const expectedAmount = Number(initialOrder.total);
    if (Math.abs(Number(verified.amount) - expectedAmount) > 0.01) throw new Error('Payment amount does not match the order');

    const savedTickets = initialOrder.tickets || [];
    // Flutterwave Standard may omit array-valued custom metadata from its
    // verification response. The server-side order is authoritative; compare
    // the optional provider copy only when it is actually returned.
    if (Array.isArray(verified.meta.tickets)) {
      const requestedTickets = verified.meta.tickets;
      if (requestedTickets.length !== savedTickets.length || requestedTickets.some((ticket: any) => {
        const saved = savedTickets.find((row: any) => row.ticketType === ticket.ticketType);
        return !saved || Number(saved.quantity) !== Number(ticket.quantity);
      })) throw new Error('Payment ticket details do not match the order');
    }
    if (savedTickets.length === 0) throw new Error('Order has no saved tickets');

    const event = await db.findById<Event>('events', eventId);
    if (!event || event.status !== 'published' || !event.is_approved) throw new Error('Event is not available for ticket purchase');

    const { default: QRCode } = await import('qrcode');
    const ticketRows: Array<{ ticket_number: string; qr_code: string; ticket_type: string; total_price: number }> = [];
    let ticketOrdinal = 0;
    for (const orderTicket of savedTickets) {
      for (let i = 0; i < orderTicket.quantity; i++) {
        ticketOrdinal++;
        const ticketNumber = `TKT-${initialOrder.order_number}-${ticketOrdinal}`;
        const qrCode = await QRCode.toDataURL(JSON.stringify({
          ticketNumber, eventId,
        }), { errorCorrectionLevel: 'M', width: 512, margin: 4 });
        ticketRows.push({ ticket_number: ticketNumber, qr_code: qrCode, ticket_type: orderTicket.ticketType, total_price: Number(orderTicket.price) });
      }
    }

    let completion: { order: Order; event: Event; tickets: Ticket[]; alreadyProcessed: boolean };
    try {
      completion = await db.transaction(async client => {
      const lockedOrder = await client.query<Order>('SELECT * FROM orders WHERE id = $1 FOR UPDATE', [orderId]);
      const order = lockedOrder.rows[0];
      if (!order) throw new Error('Order not found');
      if (order.user_id !== userId || order.event_id !== eventId) throw new Error('Payment metadata does not match the order');
      if (order.payment_status === 'completed') {
        const existing = await client.query<Ticket>('SELECT * FROM tickets WHERE order_id = $1 ORDER BY created_at, id', [orderId]);
        return { order, event, tickets: existing.rows, alreadyProcessed: true };
      }
      if (order.payment_status !== 'pending' || order.status !== 'pending') throw new Error('Order is not payable');
      if (order.payment_id && order.payment_id !== verified.reference) throw new Error('Payment reference does not match the order');
      const reservation = await client.query(
        `SELECT order_id FROM ticket_reservations
         WHERE order_id = $1 AND status = 'active' AND expires_at > NOW() FOR UPDATE`, [orderId],
      );
      if (!reservation.rowCount) throw new Error('Ticket reservation expired; contact support for a refund');

      const lockedEvent = await client.query<Event>('SELECT * FROM events WHERE id = $1 FOR UPDATE', [eventId]);
      const currentEvent = lockedEvent.rows[0];
      if (!currentEvent || currentEvent.status !== 'published' || !currentEvent.is_approved) throw new Error('Event is not available for ticket purchase');
      const updatedTypes = [...currentEvent.ticket_types];
      for (const orderTicket of savedTickets) {
        const index = updatedTypes.findIndex(type => type.name === orderTicket.ticketType);
        if (index < 0 || updatedTypes[index].isActive === false || updatedTypes[index].sold + orderTicket.quantity > updatedTypes[index].quantity) {
          throw new Error(`Not enough tickets available for ${orderTicket.ticketType}`);
        }
        updatedTypes[index] = { ...updatedTypes[index], sold: updatedTypes[index].sold + orderTicket.quantity };
      }
      await client.query('UPDATE events SET ticket_types = $2::jsonb, updated_at = NOW() WHERE id = $1', [eventId, JSON.stringify(updatedTypes)]);
      await client.query("UPDATE ticket_reservations SET status = 'completed', updated_at = NOW() WHERE order_id = $1", [orderId]);

      const created: Ticket[] = [];
      for (const ticket of ticketRows) {
        const result = await client.query<Ticket>(
          `INSERT INTO tickets (event_id, user_id, order_id, ticket_type, ticket_type_id, quantity,
            total_price, currency, status, ticket_number, qr_code, check_in_data, is_used, used_at,
            payment_id, customer_info)
           VALUES ($1, $2, $3, $4, NULL, 1, $5, $6, 'active', $7, $8, '{"checkedIn":false}'::jsonb,
            false, NULL, $9, $10::jsonb) RETURNING *`,
          [eventId, userId, orderId, ticket.ticket_type, ticket.total_price, order.currency || 'UGX', ticket.ticket_number,
            ticket.qr_code, verified.providerPaymentId || orderId, JSON.stringify(order.customer_info)],
        );
        created.push(result.rows[0]);
      }
      await client.query(
        `UPDATE orders SET payment_status = 'completed', status = 'confirmed',
         payment_id = COALESCE($2, payment_id), qr_codes = $3::jsonb, updated_at = NOW() WHERE id = $1`,
        [orderId, verified.providerPaymentId || null, JSON.stringify(ticketRows.map(ticket => ticket.qr_code))],
      );
      await client.query(
        `INSERT INTO payment_logs (order_id, action, gateway, reference, amount, currency, status,
         gateway_response, error_message, ip_address, user_agent)
         VALUES ($1, 'completed', 'flutterwave', $2, $3, $4, 'completed', $5::jsonb, NULL, NULL, NULL)`,
        [orderId, reference || verified.reference || '', verified.amount, verified.currency, JSON.stringify(verified)],
      );
      return { order: { ...order, payment_status: 'completed', status: 'confirmed' } as Order, event: currentEvent, tickets: created, alreadyProcessed: false };
      });
    } catch (completionError: any) {
      const shouldRefund = /reservation expired|not enough tickets|order is not payable|event is not available/i.test(completionError?.message || '');
      if (shouldRefund && verified.providerPaymentId) {
        try {
          const refund = await this.adapter.refund(verified.providerPaymentId, Number(verified.amount));
          if (refund.success) {
            await db.update('orders', orderId, {
              payment_status: 'refunded', status: 'cancelled', payment_id: verified.providerPaymentId,
              refund_amount: Number(verified.amount), refund_reason: 'Ticket inventory was no longer available',
              refunded_at: new Date().toISOString(),
            });
            await db.query("UPDATE ticket_reservations SET status = 'released', updated_at = NOW() WHERE order_id = $1", [orderId]);
            throw new Error('Ticket inventory was no longer available. The payment was refunded.');
          }
        } catch (refundError: any) {
          if (refundError.message?.includes('payment was refunded')) throw refundError;
          log.error('Automatic refund failed after ticket completion error', { orderId, error: refundError });
          throw new Error('Payment succeeded but ticket completion failed. Contact support for a refund.');
        }
      }
      throw completionError;
    }

    const existingEscrow = await db.findOne('escrow_transactions', { order_id: orderId });
    if (!existingEscrow) await this.escrowService.createEscrowTransaction(completion.order, completion.event);
    return {
      success: true,
      message: completion.alreadyProcessed ? 'Payment already processed' : 'Payment completed successfully',
      tickets: completion.tickets,
      orderId,
      order: completion.order,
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
