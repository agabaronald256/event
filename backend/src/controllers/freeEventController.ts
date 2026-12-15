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

    const eventRecord = event as any;
    if (eventRecord.status !== 'published' || !eventRecord.is_approved) {
      return res.status(400).json({ success: false, message: 'Event is not available for registration' });
    }

    if (!Array.isArray(ticketsReq) || ticketsReq.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'No tickets selected' 
      });
    }

    for (const t of ticketsReq) {
      if (!Number.isInteger(t.quantity) || t.quantity < 1 || t.quantity > 10) {
        return res.status(400).json({ success: false, message: 'Ticket quantities must be whole numbers between 1 and 10' });
      }
      const type = eventRecord.ticket_types.find((tt: any) => tt.name === t.ticketType);
      if (!type) {
        return res.status(404).json({ 
          success: false, 
          message: `Ticket type ${t.ticketType} not found` 
        });
      }
      
      if (type.price > 0 || type.isActive === false) {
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

    const customerInfo = {
      firstName: customerInfoReq?.firstName || req.user.first_name || '',
      lastName: customerInfoReq?.lastName || req.user.last_name || '',
      email: customerInfoReq?.email || req.user.email || '',
      phone: customerInfoReq?.phone || req.user.phone || '',
    };
    const ticketMetadata = ticketsReq.map((t: any) => {
      const type = eventRecord.ticket_types.find((tt: any) => tt.name === t.ticketType);
      return { ticketType: t.ticketType, quantity: t.quantity, price: 0, name: type.name };
    });
    const qrCodes: string[] = [];
    let qrTicketOrdinal = 0;
    for (const t of ticketsReq) {
      for (let i = 0; i < t.quantity; i++) {
        qrTicketOrdinal++;
        const ticketNumber = `${orderNumber}-${qrTicketOrdinal}`;
        const qrData = {
          ticketId: ticketNumber,
          ticketNumber,
          eventId,
        };
        qrCodes.push(await QRCode.toDataURL(JSON.stringify(qrData), {
          errorCorrectionLevel: 'M', width: 512, margin: 4,
        }));
      }
    }

    const registration = await db.transaction(async client => {
      const locked = await client.query('SELECT * FROM events WHERE id = $1 FOR UPDATE', [eventId]);
      const currentEvent = locked.rows[0] as any;
      if (!currentEvent || currentEvent.status !== 'published' || !currentEvent.is_approved) throw new Error('Event is not available for registration');
      const updatedTicketTypes = [...currentEvent.ticket_types];
      for (const ticketReq of ticketsReq) {
        const typeIndex = updatedTicketTypes.findIndex((tt: any) => tt.name === ticketReq.ticketType);
        const type = updatedTicketTypes[typeIndex];
        if (!type || type.price !== 0 || type.isActive === false) throw new Error(`Ticket type ${ticketReq.ticketType} is not available as a free ticket`);
        if (type.sold + ticketReq.quantity > type.quantity) throw new Error(`Not enough tickets available for ${ticketReq.ticketType}`);
        updatedTicketTypes[typeIndex] = { ...type, sold: type.sold + ticketReq.quantity };
      }
      const orderResult = await client.query(
        `INSERT INTO orders (event_id, user_id, customer_info, tickets, subtotal, fees, total,
          currency, exchange_rate, payment_method, payment_status, status, payment_gateway, order_number)
         VALUES ($1, $2, $3::jsonb, $4::jsonb, 0, 0, 0, 'UGX', 1, 'mobile_money', 'completed', 'confirmed', 'flutterwave', $5)
         RETURNING id`,
        [eventId, req.user!.id, JSON.stringify(customerInfo), JSON.stringify(ticketMetadata), orderNumber],
      );
      const orderId = orderResult.rows[0].id;
      await client.query('UPDATE events SET ticket_types = $2::jsonb, updated_at = NOW() WHERE id = $1', [eventId, JSON.stringify(updatedTicketTypes)]);
      const createdTickets = [];
      let qrIndex = 0;
      let ticketIndex = 0;
      for (const ticketReq of ticketsReq) {
        for (let i = 0; i < ticketReq.quantity; i++) {
          ticketIndex++;
          const result = await client.query(
            `INSERT INTO tickets (event_id, user_id, order_id, ticket_type, quantity, total_price,
              currency, status, ticket_number, qr_code, check_in_data, is_used, payment_id, customer_info)
             VALUES ($1, $2, $3, $4, 1, 0, 'UGX', 'active', $5, $6, '{"checkedIn":false}'::jsonb,
              false, $3, $7::jsonb) RETURNING *`,
            [eventId, req.user!.id, orderId, ticketReq.ticketType, `${orderNumber}-${ticketIndex}`, qrCodes[qrIndex++], JSON.stringify(customerInfo)],
          );
          createdTickets.push(result.rows[0]);
        }
      }
      const completeOrder = await client.query('UPDATE orders SET qr_codes = $2::jsonb WHERE id = $1 RETURNING *', [orderId, JSON.stringify(qrCodes)]);
      return { order: completeOrder.rows[0], event: currentEvent, tickets: createdTickets };
    });
    const createdTickets = registration.tickets;

    try {
      const emailService = new EmailService();
      await emailService.sendEmail({
        to: req.user.email || '',
        subject: `Registration Confirmed - ${registration.event.title}`,
        template: 'ticket-confirmation',
        data: {
          firstName: req.user.first_name,
          eventTitle: registration.event.title,
          eventDate: new Date(registration.event.date).toLocaleDateString(),
          eventTime: registration.event.time,
          venueName: registration.event.location?.venue,
          venueAddress: `${registration.event.location?.address}, ${registration.event.location?.city}`,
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
      orderId: registration.order.id,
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
