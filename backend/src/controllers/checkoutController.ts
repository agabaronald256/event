import { Request, Response } from 'express';
import { db } from '../utils/db';
import { User } from '../types/database';
import { getLogger } from '../utils/logger';

const log = getLogger('checkoutController.ts');

interface AuthRequest extends Request {
  user?: User;
}

export const getOrder = async (req: AuthRequest, res: Response) => {
  try {
    const { orderId } = req.params;

    const order = await db.findById('orders', orderId, '*, event:event_id(title, date, time, location, organizer_id), user:user_id(first_name, last_name, email)');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if ((order as any).user_id !== req.user?.id && (req.user as any)?.role !== 'owner') {
      return res.status(403).json({ message: 'Not authorized to view this order' });
    }

    res.json({
      success: true,
      order
    });

  } catch (error: any) {
    log.error('Get order error', { error });
    res.status(500).json({ 
      message: 'Failed to get order',
      error: error.message 
    });
  }
};

export const getUserOrders = async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const orders = await db.find('orders', { user_id: req.user?.id }, {
      select: '*, event:event_id(title, date, time, location, images)',
      sort: { column: 'created_at', ascending: false },
      range: [skip, skip + limit - 1]
    });

    const total = await db.count('orders', { user_id: req.user?.id });

    res.json({
      success: true,
      orders,
      pagination: {
        page,
        pages: Math.ceil(total / limit),
        total
      }
    });

  } catch (error: any) {
    log.error('Get user orders error', { error });
    res.status(500).json({ 
      message: 'Failed to get orders',
      error: error.message 
    });
  }
};

export const getUserTickets = async (req: AuthRequest, res: Response) => {
  try {
    const tickets = await db.find('tickets', { user_id: req.user?.id }, {
      select: '*, event:event_id(id, title, date, time, location, images, category, organizer_id, organizer:organizer_id(id, first_name, last_name, agency_details))',
      sort: { column: 'created_at', ascending: false }
    });

    const transformedTickets = tickets.map((ticket: any) => ({
      _id: ticket.id,
      event: ticket.event,
      ticketType: ticket.ticket_type,
      quantity: ticket.quantity,
      totalPrice: ticket.total_price,
      status: ticket.status,
      qrCode: ticket.qr_code,
      ticketNumber: ticket.ticket_number,
      purchaseDate: ticket.created_at,
      orderId: ticket.payment_id
    }));

    res.json({
      success: true,
      tickets: transformedTickets
    });

  } catch (error: any) {
    log.error('Get user tickets error', { error });
    res.status(500).json({ 
      message: 'Failed to get tickets',
      error: error.message 
    });
  }
};

export const cancelOrder = async (req: AuthRequest, res: Response) => {
  try {
    const { orderId } = req.params;

    const order = await db.findById('orders', orderId, '*, event:event_id(*)');
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if ((order as any).user_id !== req.user?.id) {
      return res.status(403).json({ message: 'Not authorized to cancel this order' });
    }

    const ev = (order as any).event;
    const eventDate = new Date(ev.date);
    const now = new Date();
    const hoursUntilEvent = (eventDate.getTime() - now.getTime()) / (1000 * 60 * 60);

    if (hoursUntilEvent < 24) {
      return res.status(400).json({ 
        message: 'Cannot cancel order less than 24 hours before event' 
      });
    }

    await db.update('orders', orderId, {
      status: 'cancelled',
      payment_status: 'refunded'
    });

    const updatedTicketTypes = ev.ticket_types.map((tt: any) => {
      const ticketOrder = (order as any).tickets.find((t: any) => t.ticketType === tt.name);
      if (ticketOrder) {
        return { ...tt, sold: tt.sold - ticketOrder.quantity };
      }
      return tt;
    });
    await db.update('events', ev.id, { ticket_types: updatedTicketTypes });

    await db.updateMany('tickets', { payment_id: orderId }, { status: 'cancelled' });

    res.json({
      success: true,
      message: 'Order cancelled successfully'
    });

  } catch (error: any) {
    log.error('Cancel order error', { error });
    res.status(500).json({ 
      message: 'Failed to cancel order',
      error: error.message 
    });
  }
};
