import { Request, Response } from 'express';
import { db } from '../utils/db';
import { User } from '../types/database';
import { generateQRCode } from '../utils/qrCode';
import PDFDocument from 'pdfkit';
import { createCanvas } from 'canvas';
import { getLogger } from '../utils/logger';

const log = getLogger('ticketController.ts');

interface AuthRequest extends Request {
  user?: User;
}

export const getUserTickets = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;

    const tickets = await db.find('tickets', { user_id: userId }, {
      select: '*, event:event_id(title, date, location, images, organizer_id)',
      sort: { column: 'created_at', ascending: false }
    });

    res.json({
      success: true,
      tickets
    });
  } catch (error: any) {
    log.error('Get user tickets error', { error });
    res.status(500).json({
      message: 'Failed to fetch tickets',
      error: error.message
    });
  }
};

export const getTicketDetails = async (req: AuthRequest, res: Response) => {
  try {
    const { ticketId } = req.params;
    const userId = req.user?.id;

    const ticket = await db.findOne('tickets', {
      id: ticketId,
      user_id: userId
    }, '*, event:event_id(id, title, description, date, time, location, images, organizer_id)');

    if (!ticket) {
      return res.status(404).json({
        message: 'Ticket not found or access denied'
      });
    }

    const t = ticket as any;

    if (!t.qr_code) {
      const qrData = {
        ticketId: t.id,
        eventId: t.event?.id,
        userId: t.user_id,
        ticketNumber: t.ticket_number,
        timestamp: Date.now()
      };
      
      const qrCode = await generateQRCode(JSON.stringify(qrData));
      await db.update('tickets', t.id, { qr_code: qrCode });
      t.qr_code = qrCode;
    }

    res.json({
      success: true,
      ticket: t
    });
  } catch (error: any) {
    log.error('Get ticket details error', { error });
    res.status(500).json({
      message: 'Failed to fetch ticket details',
      error: error.message
    });
  }
};

export const downloadTicket = async (req: AuthRequest, res: Response) => {
  try {
    const { ticketId } = req.params;
    const { format = 'pdf' } = req.query;
    const userId = req.user?.id;

    const ticket = await db.findOne('tickets', {
      id: ticketId,
      user_id: userId
    }, '*, event:event_id(id, title, date, time, location, organizer_id)') as any;

    if (!ticket) {
      return res.status(404).json({
        message: 'Ticket not found or access denied'
      });
    }

    if (format === 'pdf') {
      const doc = new PDFDocument();
      
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename=ticket-${ticket.ticket_number}.pdf`);
      
      doc.pipe(res);
      
      doc.fontSize(20).text('EVINCE EVENTS', 50, 50);
      doc.fontSize(16).text('EVENT TICKET', 50, 80);
      
      const event = ticket.event || {};
      doc.fontSize(14).text(`Event: ${event.title || 'Event'}`, 50, 120, { width: 320 });
      doc.text(`Date: ${event.date ? new Date(event.date).toLocaleDateString() : 'To be announced'}`, 50, 155);
      doc.text(`Time: ${event.time || 'To be announced'}`, 50, 175);
      doc.text(`Venue: ${event.location?.venue || event.location?.address || 'To be announced'}`, 50, 195, { width: 320 });
      doc.text(`Ticket #: ${ticket.ticket_number}`, 50, 230);
      doc.text(`Type: ${ticket.ticket_type}`, 50, 250);
      doc.text(`Quantity: ${ticket.quantity}`, 50, 270);
      
      const qrMatch = String(ticket.qr_code || '').match(/^data:image\/png;base64,([A-Za-z0-9+/=]+)$/);
      if (qrMatch) {
        doc.image(Buffer.from(qrMatch[1], 'base64'), 390, 115, { fit: [170, 170], align: 'center', valign: 'center' });
      }
      
      doc.text('Present this QR code at the event entrance.', 50, 320);
      doc.text('This ticket is valid for one-time entry only.', 50, 340);
      
      doc.end();
    } else {
      const canvas = createCanvas(600, 400);
      const ctx = canvas.getContext('2d');
      
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, 600, 400);
      
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(0, 0, 600, 80);
      
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 24px Arial';
      ctx.fillText('EVINCE EVENTS', 20, 35);
      ctx.font = '16px Arial';
      ctx.fillText('EVENT TICKET', 20, 60);
      
      ctx.fillStyle = '#000000';
      ctx.font = 'bold 18px Arial';
      ctx.fillText(ticket.event.title, 20, 120);
      
      ctx.font = '14px Arial';
      ctx.fillText(`Date: ${new Date(ticket.event.date).toLocaleDateString()}`, 20, 150);
      ctx.fillText(`Venue: ${ticket.event.location?.venue}`, 20, 190);
      ctx.fillText(`Ticket #: ${ticket.ticket_number}`, 20, 220);
      ctx.fillText(`Type: ${ticket.ticket_type}`, 20, 240);
      ctx.fillText(`Quantity: ${ticket.quantity}`, 20, 260);
      
      ctx.font = '12px Arial';
      ctx.fillStyle = '#666666';
      ctx.fillText('Present this ticket at the event entrance', 20, 320);
      ctx.fillText('This ticket is valid for one-time entry only', 20, 340);
      
      const buffer = canvas.toBuffer('image/png');
      
      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Content-Disposition', `attachment; filename=ticket-${ticket.ticket_number}.png`);
      res.send(buffer);
    }
  } catch (error: any) {
    log.error('Download ticket error', { error: error.message || error });
    res.status(500).json({
      message: 'Failed to download ticket',
      error: error.message
    });
  }
};

export const scanTicket = async (req: AuthRequest, res: Response) => {
  try {
    const { eventId } = req.params;
    const { qrData } = req.body;
    const userId = req.user?.id;

    const event = await db.findOne('events', {
      id: eventId,
      organizer_id: userId
    });

    if (!event) {
      return res.status(403).json({
        message: 'Access denied. You are not the organizer of this event.'
      });
    }

    let ticketData: any;
    try {
      ticketData = typeof qrData === 'string' ? JSON.parse(qrData) : qrData;
    } catch (error) {
      // A manually entered ticket number is also a valid scan input.
      ticketData = { ticketNumber: String(qrData || '').trim() };
    }

    if (!ticketData || (ticketData.eventId && ticketData.eventId !== eventId)) {
      return res.status(400).json({ success: false, message: 'This code belongs to a different event.' });
    }

    let ticket: any = null;
    const isUuid = typeof ticketData.ticketId === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(ticketData.ticketId);
    if (isUuid) {
      ticket = await db.findOne('tickets', { id: ticketData.ticketId, event_id: eventId },
        '*, user:user_id(id, first_name, last_name, email)') as any;
    }
    if (!ticket && ticketData.ticketNumber) {
      ticket = await db.findOne('tickets', { ticket_number: String(ticketData.ticketNumber), event_id: eventId },
        '*, user:user_id(id, first_name, last_name, email)') as any;
    }

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found or invalid for this event'
      });
    }

    if (ticket.is_used) {
      return res.status(400).json({
        success: false,
        message: 'Ticket has already been used',
        ticket: {
          _id: ticket.id,
          ticketNumber: ticket.ticket_number,
          customerInfo: {
            firstName: ticket.user?.first_name,
            lastName: ticket.user?.last_name,
            email: ticket.user?.email
          },
          ticketType: ticket.ticket_type,
          quantity: ticket.quantity,
          isUsed: ticket.is_used,
          usedAt: ticket.used_at
        }
      });
    }

    await db.update('tickets', ticket.id, {
      is_used: true,
      used_at: new Date().toISOString(),
      status: 'used'
    });

    res.json({
      success: true,
      message: 'Ticket validated successfully',
      ticket: {
        _id: ticket.id,
        ticketNumber: ticket.ticket_number,
        customerInfo: {
          firstName: ticket.user?.first_name,
          lastName: ticket.user?.last_name,
          email: ticket.user?.email
        },
        ticketType: ticket.ticket_type,
        quantity: ticket.quantity,
        isUsed: true,
        usedAt: new Date().toISOString()
      }
    });
  } catch (error: any) {
    log.error('Scan ticket error', { error });
    res.status(500).json({
      success: false,
      message: 'Failed to scan ticket',
      error: error.message
    });
  }
};

export const getScanStats = async (req: AuthRequest, res: Response) => {
  try {
    const { eventId } = req.params;
    const userId = req.user?.id;

    const event = await db.findOne('events', {
      id: eventId,
      organizer_id: userId
    });

    if (!event) {
      return res.status(403).json({
        message: 'Access denied. You are not the organizer of this event.'
      });
    }

    const totalTickets = await db.count('tickets', { event_id: eventId });
    const scannedTickets = await db.count('tickets', { 
      event_id: eventId, 
      is_used: true 
    });
    const remainingTickets = totalTickets - scannedTickets;
    const scanRate = totalTickets > 0 ? Math.round((scannedTickets / totalTickets) * 100) : 0;

    res.json({
      success: true,
      stats: {
        totalTickets,
        scannedTickets,
        remainingTickets,
        scanRate
      }
    });
  } catch (error: any) {
    log.error('Get scan stats error', { error });
    res.status(500).json({
      message: 'Failed to fetch scan statistics',
      error: error.message
    });
  }
};

export const getUserStats = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;

    const totalTickets = await db.count('tickets', { user_id: userId });
    
    const tickets = await db.find('tickets', { user_id: userId }, {
      select: 'total_price, event:event_id(date)'
    });

    const now = new Date();
    const upcomingEvents = tickets.filter((ticket: any) => 
      new Date(ticket.event?.date) > now
    ).length;
    
    const pastEvents = tickets.filter((ticket: any) => 
      new Date(ticket.event?.date) <= now
    ).length;

    const totalSpent = tickets.reduce((sum: number, ticket: any) => sum + (ticket.total_price || 0), 0);

    res.json({
      success: true,
      stats: {
        totalTickets,
        upcomingEvents,
        pastEvents,
        totalSpent
      }
    });
  } catch (error: any) {
    log.error('Get user stats error', { error });
    res.status(500).json({
      message: 'Failed to fetch user statistics',
      error: error.message
    });
  }
};
