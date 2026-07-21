import { Request, Response } from 'express';
import { db } from '../utils/db';
import { User } from '../types/database';
import QRCode from 'qrcode';
import { EmailService } from '../services/EmailService';
import { getLogger } from '../utils/logger';

const log = getLogger('freeEventController.ts');

interface AuthRequest extends Request {
  user?: User;
}

export const registerForFreeEvent = async (req: AuthRequest, res: Response) => {
  try {
    const { eventId } = req.params;
    const { tickets: ticketsReq, customerInfo: customerInfoReq } = req.body;

    if (!req.user?.id) {
      return res.status(401).json({ 
        success: false, 
        message: 'Authentication required' 
      });
    }

    const event = await db.findById('events', eventId);
    if (!event) {
      return res.status(404).json({ 
        success: false, 
        message: 'Event not found' 
      });
    }

    if (!Array.isArray(ticketsReq) || ticketsReq.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'No tickets selected' 
      });
    }

    for (const t of ticketsReq) {
      const type = (event as any).ticket_types.find((tt: any) => tt.name === t.ticketType);
      if (!type) {
        return res.status(404).json({ 
          success: false, 
          message: `Ticket type ${t.ticketType} not found` 
        });
      }
      
      if (type.price > 0) {
        return res.status(400).json({ 
          success: false, 
          message: `Ticket type ${t.ticketType} is not free. Please use the payment flow.` 
        });
      }
      
      if (type.sold + t.quantity > type.quantity) {
        return res.status(400).json({ 
          success: false, 
          message: `Not enough tickets available for ${t.ticketType}` 
        });
      }
    }

    const orderNumber = `ORD-FREE-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

    const order = await db.create('orders', {
      event_id: eventId,
      user_id: req.user.id,
      customer_info: {
        firstName: customerInfoReq?.firstName || req.user.first_name || '',
        lastName: customerInfoReq?.lastName || req.user.last_name || '',
        email: customerInfoReq?.email || req.user.email || '',
        phone: customerInfoReq?.phone || req.user.phone || ''
      },
      tickets: ticketsReq.map((t: any) => {
        const type = (event as any).ticket_types.find((tt: any) => tt.name === t.ticketType);
        return { 
          ticketType: t.ticketType, 
          quantity: t.quantity, 
          price: 0,
          name: type.name 
        };
      }),
      subtotal: 0,
      fees: 0,
      total: 0,
      payment_method: 'mobile_money',
      payment_status: 'completed',
      status: 'confirmed',
      order_number: orderNumber
    });

    const updatedTicketTypes = (event as any).ticket_types.map((tt: any) => {
      const ticketReq = ticketsReq.find((t: any) => t.ticketType === tt.name);
      if (ticketReq) {
        return { ...tt, sold: tt.sold + ticketReq.quantity };
      }
      return tt;
    });

    await db.update('events', eventId, { ticket_types: updatedTicketTypes });

    const createdTickets = [];
    for (const t of ticketsReq) {
      const type = (event as any).ticket_types.find((tt: any) => tt.name === t.ticketType);
      
      for (let i = 0; i < t.quantity; i++) {
        const qrData = {
          ticketId: `${orderNumber}-${t.ticketType}-${i + 1}`,
          eventId,
          userId: req.user.id,
          ticketType: t.ticketType,
          quantity: 1
        };
        
        const qrCode = await QRCode.toDataURL(JSON.stringify(qrData));
        
        const ticket = await db.create('tickets', {
          event_id: eventId,
          user_id: req.user.id,
          order_id: order!.id,
          ticket_type: t.ticketType,
          quantity: 1,
          total_price: 0,
          status: 'active',
          payment_id: order!.id,
          qr_code: qrCode,
          customer_info: {
            firstName: customerInfoReq?.firstName || req.user.first_name || '',
            lastName: customerInfoReq?.lastName || req.user.last_name || '',
            email: customerInfoReq?.email || req.user.email || '',
            phone: customerInfoReq?.phone || req.user.phone || ''
          },
          is_used: false,
          ticket_number: `${orderNumber}-${i + 1}`,
          check_in_data: { checkedIn: false }
        }, '*, event:event_id(*), user:user_id(*)');
        
        createdTickets.push(ticket);
      }
    }

    try {
      const emailService = new EmailService();
      await emailService.sendEmail({
        to: req.user.email || '',
        subject: `Registration Confirmed - ${(event as any).title}`,
        template: 'ticket-confirmation',
        data: {
          firstName: req.user.first_name,
          eventTitle: (event as any).title,
          eventDate: new Date((event as any).date).toLocaleDateString(),
          eventTime: (event as any).time,
          venueName: (event as any).location?.venue,
          venueAddress: `${(event as any).location?.address}, ${(event as any).location?.city}`,
          ticketCount: createdTickets.length,
          orderNumber: orderNumber,
          totalAmount: 'FREE',
          currency: '',
          isFree: true,
          dashboardUrl: `${process.env.FRONTEND_URL}/my-tickets`
        }
      });
    } catch (emailError) {
      log.error('Email sending failed', { error: emailError });
    }

    const io = req.app.get('io');
    if (io) {
      io.to(`event-${eventId}`).emit('ticketSold', { eventId });
    }

    res.json({
      success: true,
      message: 'Registration successful!',
      tickets: createdTickets,
      orderId: order!.id,
      orderNumber: orderNumber
    });
  } catch (error: any) {
    log.error('Free event registration error', { error });
    res.status(500).json({ 
      success: false, 
      message: 'Registration failed. Please try again.' 
    });
  }
};

export const checkIfEventIsFree = async (req: Request, res: Response) => {
  try {
    const { eventId } = req.params;

    const event = await db.findById('events', eventId);
    if (!event) {
      return res.status(404).json({ 
        success: false, 
        message: 'Event not found' 
      });
    }

    const e = event as any;
    const ticketTypes = e.ticket_types || [];
    const isFree = ticketTypes.every((ticket: any) => ticket.price === 0);
    const hasFreeTickets = ticketTypes.some((ticket: any) => ticket.price === 0);
    const hasPaidTickets = ticketTypes.some((ticket: any) => ticket.price > 0);

    res.json({
      success: true,
      isFree,
      hasFreeTickets,
      hasPaidTickets,
      ticketTypes: ticketTypes.map((t: any) => ({
        name: t.name,
        price: t.price,
        isFree: t.price === 0
      }))
    });
  } catch (error) {
    log.error('Check free event error', { error });
    res.status(500).json({ 
      success: false, 
      message: 'Failed to check event pricing' 
    });
  }
};
