import { Request, Response } from 'express';
import axios from 'axios';
import QRCode from 'qrcode';
import { db } from '../utils/db';
import { User } from '../types/database';
import { sendEmail } from '../utils/sendEmail';
import { getPaymentAdapter } from '../payments';
import { PaymentInitParams } from '../payments/types';
import { MonitoringService } from '../services/MonitoringService';
import { getLogger } from '../utils/logger';

const log = getLogger('paymentController.ts');

interface AuthRequest extends Request {
  user?: User;
}

const adapter = getPaymentAdapter();

let FX_CACHE: Record<string, number> = { UGX: 1, USD: 3800, EUR: 4100, GBP: 4800 };
let FX_TS = 0;
const FX_TTL_MS = 24 * 60 * 60 * 1000;

const getFxRates = async () => {
  const now = Date.now();
  if (now - FX_TS < FX_TTL_MS) return FX_CACHE;
  try {
    const res = await axios.get('https://api.exchangerate.host/latest', { params: { base: 'UGX', symbols: 'USD,EUR,GBP' } });
    const rates = res.data?.rates || {};
    const next: Record<string, number> = {
      USD: rates.USD ? 1 / rates.USD : FX_CACHE.USD,
      EUR: rates.EUR ? 1 / rates.EUR : FX_CACHE.EUR,
      GBP: rates.GBP ? 1 / rates.GBP : FX_CACHE.GBP,
      UGX: 1
    };
    FX_CACHE = next;
    FX_TS = now;
  } catch {}
  return FX_CACHE;
};

export const initiatePayment = async (req: AuthRequest, res: Response) => {
  try {
    const { eventId, tickets: ticketsReq, paymentMethod, currency, customerInfo: customerInfoReq } = req.body;

    const event = await db.findById('events', eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    if (!Array.isArray(ticketsReq) || ticketsReq.length === 0) {
      return res.status(400).json({ message: 'No tickets selected' });
    }

    const e = event as any;

    for (const t of ticketsReq) {
      const type = e.ticket_types.find((tt: any) => tt.name === t.ticketType);
      if (!type) {
        return res.status(404).json({ message: `Ticket type ${t.ticketType} not found` });
      }
      if (type.sold + t.quantity > type.quantity) {
        return res.status(400).json({ message: `Not enough tickets available for ${t.ticketType}` });
      }
    }

    const totalAmountUGX = ticketsReq.reduce((sum: number, t: any) => {
      const type = e.ticket_types.find((tt: any) => tt.name === t.ticketType);
      return sum + (type.price * t.quantity);
    }, 0);
    const selectedCurrency = currency || 'UGX';
    const fx = await getFxRates();
    const rate = fx[selectedCurrency] || 1;
    const totalAmount = selectedCurrency === 'UGX' ? totalAmountUGX : Math.round(totalAmountUGX / rate);
    const reference = `EVT-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

    const order = await db.create('orders', {
      event_id: eventId,
      user_id: req.user?.id,
      customer_info: {
        firstName: customerInfoReq?.firstName || (req.user as any)?.first_name || '',
        lastName: customerInfoReq?.lastName || (req.user as any)?.last_name || '',
        email: customerInfoReq?.email || req.user?.email || '',
        phone: customerInfoReq?.phone || (req.user as any)?.phone || ''
      },
      tickets: ticketsReq.map((t: any) => {
        const type = e.ticket_types.find((tt: any) => tt.name === t.ticketType);
        return { ticketType: t.ticketType, quantity: t.quantity, price: type.price, name: type.name };
      }),
      subtotal: totalAmountUGX,
      fees: Math.round(totalAmountUGX * 0.05),
      total: totalAmountUGX + Math.round(totalAmountUGX * 0.05),
      payment_method: paymentMethod || 'card',
      payment_status: 'pending',
      status: 'pending',
      order_number: orderNumber
    });

    const initParams: PaymentInitParams = {
      reference,
      amount: totalAmount,
      currency: selectedCurrency,
      redirectUrl: `${process.env.FRONTEND_URL}/payment/callback`,
      customer: {
        email: customerInfoReq?.email || req.user?.email,
        name: `${customerInfoReq?.firstName || (req.user as any)?.first_name || ''} ${customerInfoReq?.lastName || (req.user as any)?.last_name || ''}`.trim(),
        phonenumber: customerInfoReq?.phone || (req.user as any)?.phone || ''
      },
      title: 'Evince Events',
      description: `Ticket for ${e.title}`,
      logo: '',
      meta: {
        eventId,
        tickets: ticketsReq,
        userId: req.user?.id,
        orderId: order!.id
      }
    };

    const result = await adapter.initiate(initParams);

    res.json({
      success: true,
      paymentUrl: result.paymentUrl,
      reference: result.reference
    });
  } catch (error: any) {
    log.error('Payment initiation error', { error });
    
    const monitoringService = new MonitoringService();
    await monitoringService.trackPaymentFailure(
      req.body.orderId || 'unknown',
      'flutterwave',
      error.message || 'Payment initiation failed',
      { error: error.message, stack: error.stack }
    );
    
    res.status(500).json({ message: 'Payment initiation failed' });
  }
};

export const refundOrder = async (req: AuthRequest, res: Response) => {
  try {
    const { orderId } = req.params;
    const { amount, reason } = req.body;

    if (!req.user?.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const PaymentService = (await import('../services/PaymentService')).default;
    const paymentService = new PaymentService();

    const result = await paymentService.processRefund(
      orderId,
      req.user.id,
      amount,
      reason
    );

    res.json({
      success: result.success,
      message: result.message,
      refundAmount: result.refundAmount
    });
  } catch (error: any) {
    log.error('Refund order error', { error });
    res.status(error.message.includes('Unauthorized') ? 403 : 
               error.message.includes('not found') ? 404 : 400)
       .json({ message: error.message || 'Refund failed' });
  }
};

export const verifyPayment = async (req: AuthRequest, res: Response) => {
  try {
    const { reference } = req.params;
    const referenceOrId = (req.query.transaction_id as string) || reference;
    const paymentData = await adapter.verify(referenceOrId);

    if (paymentData.status === 'successful') {
      const { eventId, tickets: ticketsMeta, userId, orderId } = paymentData.meta;

      if (!eventId) throw new Error('Event ID missing from payment meta');
      const event = await db.findById('events', eventId);
      if (event && Array.isArray(ticketsMeta)) {
        const updatedTicketTypes = [...(event as any).ticket_types];
        for (const t of ticketsMeta) {
          const idx = updatedTicketTypes.findIndex((tt: any) => tt.name === t.ticketType);
          if (idx !== -1) {
            updatedTicketTypes[idx] = {
              ...updatedTicketTypes[idx],
              sold: updatedTicketTypes[idx].sold + parseInt(String(t.quantity))
            };
          }
        }
        await db.update('events', eventId!, { ticket_types: updatedTicketTypes });
      }

      const createdTickets = [] as any[];
      if (Array.isArray(ticketsMeta)) {
        for (const t of ticketsMeta) {
          const type = (event as any)?.ticket_types.find((tt: any) => tt.name === t.ticketType);
          const priceUGX = type ? type.price : 0;
          for (let i = 0; i < parseInt(String(t.quantity)); i++) {
            const qrData = {
              ticketId: `${paymentData.reference || reference}-${t.ticketType}-${i + 1}`,
              eventId,
              userId,
              ticketType: t.ticketType,
              quantity: 1
            };
            const qrCode = await QRCode.toDataURL(JSON.stringify(qrData));
            const ticket = await db.create('tickets', {
              event_id: eventId,
              user_id: userId,
              order_id: orderId,
              ticket_type: t.ticketType,
              quantity: 1,
              total_price: priceUGX,
              status: 'active',
              payment_id: orderId,
              qr_code: qrCode,
              customer_info: {
                firstName: (req.user as any)?.first_name || '',
                lastName: (req.user as any)?.last_name || '',
                email: req.user?.email || '',
                phone: (req.user as any)?.phone || ''
              },
              is_used: false,
              ticket_number: `${paymentData.reference || reference}-${t.ticketType}-${i + 1}`,
              check_in_data: { checkedIn: false }
            }, '*, event:event_id(*), user:user_id(*)');
            createdTickets.push(ticket);
          }
        }
      }

      if (orderId) {
        await db.update('orders', orderId, {
          payment_status: 'completed',
          status: 'confirmed',
          payment_id: String(paymentData.providerPaymentId)
        });
      }

      try {
        const itemsHtml = Array.isArray(ticketsMeta) ? ticketsMeta.map((t: any) => `<li>${t.ticketType} × ${t.quantity}</li>`).join('') : '';
        const emailHtml = `
          <h2>Ticket Purchase Confirmed!</h2>
          <p>Dear ${(req.user as any)?.first_name},</p>
          <p>Your ticket purchase for <strong>${(event as any)?.title}</strong> has been confirmed.</p>
          <p><strong>Details:</strong></p>
          <ul>
            <li>Event: ${(event as any)?.title}</li>
            <li>Date: ${(event as any)?.date}</li>
            <li>Venue: ${(event as any)?.location?.venue}</li>
            ${itemsHtml}
            <li>Total Amount: ${paymentData.currency} ${paymentData.amount}</li>
            <li>Order ID: ${orderId}</li>
          </ul>
          <p>Please keep this email for your records. You can also download your ticket from your dashboard.</p>
          <p>Thank you for choosing Evince Events!</p>
        `;
        
        await sendEmail({
          email: req.user?.email || '',
          subject: 'Ticket Purchase Confirmation - Evince Events',
          message: 'Your ticket purchase has been confirmed!',
          html: emailHtml
        });
      } catch (emailError) {
        log.error('Email sending failed', { error: emailError });
      }

      const io = req.app.get('io');
      io.to(`event-${eventId}`).emit('ticketSold', { eventId });

      res.json({
        success: true,
        message: 'Payment verified successfully',
        tickets: createdTickets,
        orderId: orderId || null
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Payment verification failed'
      });
    }
  } catch (error) {
    log.error('Payment verification error', { error });
    res.status(500).json({ message: 'Payment verification failed' });
  }
};

export const getPaymentHistory = async (req: AuthRequest, res: Response) => {
  try {
    const tickets = await db.find('tickets', { user_id: req.user?.id }, {
      select: '*, event:event_id(title, date, location, images)',
      sort: { column: 'created_at', ascending: false }
    });

    res.json({
      success: true,
      tickets
    });
  } catch (error) {
    log.error('Get payment history error', { error });
    res.status(500).json({ message: 'Server error' });
  }
};

export const getOrderDetails = async (req: AuthRequest, res: Response) => {
  try {
    const { orderId } = req.params;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const PaymentService = (await import('../services/PaymentService')).default;
    const paymentService = new PaymentService();

    const details = await paymentService.getOrderPaymentDetails(orderId);

    const isCustomer = details.order.user_id === userId;
    const isOrganizer = details.event.organizer_id === userId;
    const isOwner = (req.user as any)?.role === 'owner';

    if (!isCustomer && !isOrganizer && !isOwner) {
      return res.status(403).json({ 
        success: false, 
        message: 'Unauthorized to view this order' 
      });
    }

    res.json({
      success: true,
      order: details.order,
      tickets: details.tickets,
      event: details.event
    });
  } catch (error: any) {
    log.error('Get order details error', { error });
    res.status(error.message.includes('not found') ? 404 : 500).json({ 
      success: false, 
      message: error.message || 'Failed to get order details' 
    });
  }
};

export const getPaymentLogs = async (req: AuthRequest, res: Response) => {
  try {
    const { orderId } = req.params;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    if ((req.user as any)?.role !== 'owner') {
      return res.status(403).json({ 
        success: false, 
        message: 'Only platform owners can view payment logs' 
      });
    }

    const PaymentService = (await import('../services/PaymentService')).default;
    const paymentService = new PaymentService();

    const logs = await paymentService.getPaymentLogs(orderId);

    res.json({
      success: true,
      logs
    });
  } catch (error: any) {
    log.error('Get payment logs error', { error });
    res.status(500).json({ 
      success: false, 
      message: error.message || 'Failed to get payment logs' 
    });
  }
};

export const flutterwaveWebhook = async (req: Request, res: Response) => {
  try {
    const PaymentService = (await import('../services/PaymentService')).default;
    const paymentService = new PaymentService();

    const result = await paymentService.processWebhook(req);

    if (result === null) {
      return res.status(403).json({ success: false, message: 'Invalid webhook signature' });
    }

    res.json({ 
      success: true, 
      message: result.message,
      orderId: result.orderId 
    });
  } catch (err) {
    log.error('Flutterwave webhook error', { error: err });
    res.status(500).json({ success: false, message: 'Webhook processing failed' });
  }
};
