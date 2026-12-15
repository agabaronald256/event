import { Request, Response } from 'express';
import { db } from '../utils/db';
import { User } from '../types/database';
import { sendEmail } from '../utils/sendEmail';
import { getPaymentAdapter } from '../payments';
import PaymentService from '../services/PaymentService';
import { MonitoringService } from '../services/MonitoringService';
import { getLogger } from '../utils/logger';

const log = getLogger('paymentController.ts');

interface AuthRequest extends Request {
  user?: User;
}

export const initiatePayment = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user?.id) return res.status(401).json({ message: 'Authentication required' });
    if (!process.env.FLUTTERWAVE_SECRET_KEY || !process.env.FLUTTERWAVE_PUBLIC_KEY || !process.env.FLUTTERWAVE_WEBHOOK_SECRET) {
      return res.status(503).json({ message: 'Payment provider is not configured' });
    }
    const { eventId, tickets = [], paymentMethod, currency = 'UGX', customerInfo = {} } = req.body;
    if (!Array.isArray(tickets) || tickets.length === 0) return res.status(400).json({ message: 'No tickets selected' });
    const customer = {
      firstName: String(customerInfo.firstName || req.user.first_name || '').trim(),
      lastName: String(customerInfo.lastName || req.user.last_name || '').trim(),
      email: String(customerInfo.email || req.user.email || '').trim(),
      phone: String(customerInfo.phone || req.user.phone || '').trim(),
    };
    if (!customer.firstName || !customer.lastName || !customer.email || !customer.phone) {
      return res.status(400).json({ message: 'Complete customer information is required' });
    }
    const result = await new PaymentService().initiatePayment({
      eventId,
      userId: req.user.id,
      tickets: tickets.map((ticket: any) => ({ ticketType: String(ticket.ticketType || ''), quantity: Number(ticket.quantity) })),
      customerInfo: customer,
      paymentMethod: paymentMethod || 'card',
      currency: String(currency).toUpperCase(),
    });

    res.json({
      success: true,
      paymentUrl: result.paymentUrl,
      reference: result.reference
    });
  } catch (error: any) {
    log.error('Payment initiation error', { error });
    
    try {
      const monitoringService = new MonitoringService();
      await monitoringService.trackPaymentFailure('unknown', 'flutterwave', error.message || 'Payment initiation failed', { error: error.message });
    } catch (monitoringError) {
      log.error('Failed to store payment failure metric', { error: monitoringError });
    }
    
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
    if (!req.user?.id) return res.status(401).json({ message: 'Authentication required' });
    const { reference } = req.params;
    const referenceOrId = (req.query.transaction_id as string) || reference;
    const adapter = getPaymentAdapter();
    const paymentData = await adapter.verify(referenceOrId);

    if (paymentData.status === 'successful') {
      const completion = await new PaymentService().completeVerifiedPayment(paymentData, referenceOrId, req.user.id);
      const order = completion.order as any;
      const event = await db.findById('events', order?.event_id);
      try {
        await sendEmail({
          email: req.user.email,
          subject: 'Ticket Purchase Confirmation - Evince Events',
          message: `Your ticket purchase for ${event?.title || 'your event'} has been confirmed.`,
          html: `<h2>Ticket Purchase Confirmed</h2><p>Your order ${order?.order_number || completion.orderId} is confirmed.</p>`,
        });
      } catch (emailError) { log.error('Email sending failed', { error: emailError }); }
      const io = req.app.get('io');
      io.to(`event-${order?.event_id}`).emit('ticketSold', { eventId: order?.event_id });

      return res.json({ success: true, message: completion.message, tickets: completion.tickets, orderId: completion.orderId || null });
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
