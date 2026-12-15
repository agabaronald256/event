import { db } from '../utils/db';
import { Event, Ticket, Order } from '../models';
import { getLogger } from '../utils/logger';

const log = getLogger('TicketService.ts');

export interface TicketTypeRequest {
  name: string;
  description?: string;
  price: number;
  currency?: string;
  quantity: number;
  saleStartDate?: Date;
  saleEndDate?: Date;
  benefits?: string[];
}

export interface TicketTypeUpdate {
  name?: string;
  description?: string;
  price?: number;
  currency?: string;
  quantity?: number;
  saleStartDate?: Date;
  saleEndDate?: Date;
  benefits?: string[];
  isActive?: boolean;
}

export interface TicketReservation {
  eventId: string;
  ticketTypeId: string;
  quantity: number;
  customerInfo: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
}

export interface ReservationResult {
  reservationId: string;
  expiresAt: Date;
  totalPrice: number;
  currency: string;
}

export class TicketService {
  private readonly RESERVATION_EXPIRY_MINUTES = 15;

  async addTicketTypes(eventId: string, organizerId: string, ticketTypes: TicketTypeRequest[]): Promise<Event> {
    const event = await db.findOne<Event>('events', { id: eventId, organizer_id: organizerId });
    if (!event) {
      throw new Error('Event not found or you do not have permission to modify it');
    }

    if (event.status !== 'draft') {
      throw new Error('Cannot modify ticket types of published events');
    }

    const existingNames = event.ticket_types.map(t => t.name.toLowerCase());
    const newNames = ticketTypes.map(t => t.name.toLowerCase());
    const allNames = [...existingNames, ...newNames];
    const uniqueNames = new Set(allNames);

    if (allNames.length !== uniqueNames.size) {
      throw new Error('Ticket type names must be unique within an event');
    }

    const newTicketTypes = ticketTypes.map(ticketType => ({
      ...ticketType,
      currency: ticketType.currency || 'UGX',
      sold: 0,
      available: ticketType.quantity,
      saleStartDate: ticketType.saleStartDate || new Date(),
      isActive: true
    }));

    const updatedTicketTypes = [...event.ticket_types, ...newTicketTypes];

    const updatedEvent = await db.update<Event>('events', eventId, { ticket_types: updatedTicketTypes });
    if (!updatedEvent) {
      throw new Error('Failed to update event ticket types');
    }

    return updatedEvent;
  }

  async updateTicketType(eventId: string, ticketTypeId: string, organizerId: string, updates: TicketTypeUpdate): Promise<Event> {
    const event = await db.findOne<Event>('events', { id: eventId, organizer_id: organizerId });
    if (!event) {
      throw new Error('Event not found or you do not have permission to modify it');
    }

    if (event.status !== 'draft') {
      throw new Error('Cannot modify ticket types of published events');
    }

    const ticketType = event.ticket_types.find(t => t.id === ticketTypeId);
    if (!ticketType) {
      throw new Error('Ticket type not found');
    }

    if (updates.name && updates.name !== ticketType.name) {
      const existingNames = event.ticket_types
        .filter(t => t.id !== ticketTypeId)
        .map(t => t.name.toLowerCase());

      if (existingNames.includes(updates.name.toLowerCase())) {
        throw new Error('Ticket type name must be unique within an event');
      }
    }

    const updatedTicketTypes = event.ticket_types.map(t => {
      if (t.id !== ticketTypeId) return t;
      const updated = { ...t, ...updates };
      if (updates.quantity !== undefined) {
        updated.available = updates.quantity - t.sold;
      }
      return updated;
    });

    const updatedEvent = await db.update<Event>('events', eventId, { ticket_types: updatedTicketTypes });
    if (!updatedEvent) {
      throw new Error('Failed to update ticket type');
    }

    return updatedEvent;
  }

  async checkAvailability(eventId: string, ticketTypeId: string, quantity: number): Promise<boolean> {
    const event = await db.findById<Event>('events', eventId);
    if (!event) {
      throw new Error('Event not found');
    }

    if (event.status !== 'published') {
      return false;
    }

    const ticketType = event.ticket_types.find(t => t.id === ticketTypeId);
    if (!ticketType || !ticketType.isActive) {
      return false;
    }

    const now = new Date();
    if (ticketType.saleStartDate && now < new Date(ticketType.saleStartDate)) {
      return false;
    }
    if (ticketType.saleEndDate && now > new Date(ticketType.saleEndDate)) {
      return false;
    }

    return ticketType.available >= quantity;
  }

  async reserveTickets(reservation: TicketReservation): Promise<ReservationResult> {
    const event = await db.findById<Event>('events', reservation.eventId);
    if (!event) {
      throw new Error('Event not found');
    }

    if (event.status !== 'published') {
      throw new Error('Event is not available for ticket sales');
    }

    const ticketType = event.ticket_types.find(t => t.id === reservation.ticketTypeId);
    if (!ticketType || !ticketType.isActive) {
      throw new Error('Ticket type not found or inactive');
    }

    const isAvailable = await this.checkAvailability(
      reservation.eventId,
      reservation.ticketTypeId,
      reservation.quantity
    );

    if (!isAvailable) {
      throw new Error('Insufficient tickets available');
    }

    const updatedTicketTypes = event.ticket_types.map(t => {
      if (t.id !== reservation.ticketTypeId) return t;
      return { ...t, available: t.available - reservation.quantity };
    });
    await db.update('events', reservation.eventId, { ticket_types: updatedTicketTypes });

    const reservationId = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
    const totalPrice = ticketType.price * reservation.quantity;

    return {
      reservationId,
      expiresAt,
      totalPrice,
      currency: ticketType.currency
    };
  }

  async generateTickets(orderId: string): Promise<Ticket[]> {
    const order = await db.findById<Order>('orders', orderId, '*, event:event_id(*)');
    if (!order) {
      throw new Error('Order not found');
    }

    if (order.payment_status !== 'completed') {
      throw new Error('Payment must be completed before generating tickets');
    }

    const existingTickets = await db.find<Ticket>('tickets', { order_id: orderId });
    if (existingTickets.length > 0) {
      return existingTickets;
    }

    const event = (order as any).event as Event;
    const tickets: Ticket[] = [];

    for (const orderTicket of order.tickets) {
      for (let i = 0; i < orderTicket.quantity; i++) {
        const ticketNumber = this.generateTicketNumber();
        const qrCode = await this.generateQRCode(ticketNumber, event.id);

        const ticket = await db.create<Ticket>('tickets', {
          event_id: event.id,
          user_id: order.user_id,
          order_id: orderId,
          ticket_type: orderTicket.ticketType,
          ticket_type_id: null,
          ticket_number: ticketNumber,
          qr_code: qrCode,
          quantity: 1,
          total_price: orderTicket.price,
          currency: order.currency,
          customer_info: order.customer_info,
          status: 'active',
          is_used: false,
          used_at: null,
          check_in_data: { checkedIn: false },
          payment_id: order.payment_id
        });

        if (ticket) {
          tickets.push(ticket);
        }
      }
    }

    await this.updateEventTicketSales(event.id, order.tickets);

    return tickets;
  }

  async getUserTickets(userId: string, eventId?: string): Promise<Ticket[]> {
    const query: Record<string, any> = { user_id: userId };
    if (eventId) {
      query.event_id = eventId;
    }

    return db.find<Ticket>('tickets', query, {
      sort: { column: 'created_at', ascending: false },
      select: '*, event:event_id(title, date, time, location, featured_image), order:order_id(order_number, total, currency)'
    });
  }

  async getTicketByQRCode(qrCode: string): Promise<Ticket | null> {
    const result = await db.query<{ id: string }>(
      'SELECT id FROM tickets WHERE qr_code_hash = md5($1) AND qr_code = $1 LIMIT 1',
      [qrCode],
    );
    if (!result.rows[0]) return null;

    return db.findById<Ticket>('tickets', result.rows[0].id,
      '*, event:event_id(title, date, time, location, organizer_id), user:user_id(first_name, last_name, email)');
  }

  async updateTicketQuantity(eventId: string, ticketTypeId: string, organizerId: string, newQuantity: number): Promise<Event> {
    const event = await db.findOne<Event>('events', { id: eventId, organizer_id: organizerId });
    if (!event) {
      throw new Error('Event not found or you do not have permission to modify it');
    }

    const ticketType = event.ticket_types.find(t => t.id === ticketTypeId);
    if (!ticketType) {
      throw new Error('Ticket type not found');
    }

    if (newQuantity < ticketType.sold) {
      throw new Error('Cannot reduce quantity below number of tickets already sold');
    }

    const oldQuantity = ticketType.quantity;
    const updatedTicketTypes = event.ticket_types.map(t => {
      if (t.id !== ticketTypeId) return t;
      return { ...t, quantity: newQuantity, available: newQuantity - t.sold };
    });

    const updatedEvent = await db.update<Event>('events', eventId, { ticket_types: updatedTicketTypes });
    if (!updatedEvent) {
      throw new Error('Failed to update ticket quantity');
    }

    log.info(`Ticket quantity updated for event ${eventId}, ticket type ${ticketTypeId}: ${oldQuantity} -> ${newQuantity}`);

    return updatedEvent;
  }

  async getTicketSalesSummary(eventId: string, organizerId: string): Promise<any> {
    const event = await db.findOne<Event>('events', { id: eventId, organizer_id: organizerId });
    if (!event) {
      throw new Error('Event not found or you do not have permission to view it');
    }

    return {
      eventId,
      eventTitle: event.title,
      totalTickets: event.total_tickets,
      soldTickets: event.sold_tickets,
      availableTickets: event.total_tickets - event.sold_tickets,
      totalRevenue: event.revenue,
      ticketTypes: event.ticket_types.map(ticketType => ({
        id: ticketType.id,
        name: ticketType.name,
        price: ticketType.price,
        currency: ticketType.currency,
        quantity: ticketType.quantity,
        sold: ticketType.sold,
        available: ticketType.available,
        revenue: ticketType.price * ticketType.sold,
        isActive: ticketType.isActive
      }))
    };
  }

  private generateTicketNumber(): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substr(2, 6).toUpperCase();
    return `TKT-${timestamp}-${random}`;
  }

  private async generateQRCode(ticketNumber: string, eventId: string): Promise<string> {
    const { default: QRCode } = await import('qrcode');
    const qrData = { ticketNumber, eventId, timestamp: Date.now() };

    return QRCode.toDataURL(JSON.stringify(qrData), {
      errorCorrectionLevel: 'M',
      margin: 1,
      color: { dark: '#000000', light: '#FFFFFF' }
    });
  }

  private async updateEventTicketSales(eventId: string, orderTickets: any[]): Promise<void> {
    const event = await db.findById<Event>('events', eventId);
    if (!event) return;

    const updatedTicketTypes = event.ticket_types.map(t => {
      const orderTicket = orderTickets.find((ot: any) => ot.ticketType === t.name);
      if (orderTicket) {
        return {
          ...t,
          sold: t.sold + orderTicket.quantity,
          available: t.quantity - (t.sold + orderTicket.quantity)
        };
      }
      return t;
    });

    await db.update('events', eventId, { ticket_types: updatedTicketTypes });
  }

  async cancelTickets(ticketIds: string[], organizerId: string, reason?: string): Promise<Ticket[]> {
    const tickets = await db.find<Ticket>('tickets', { id: ticketIds }, {
      select: '*, event:event_id(*)'
    });

    if (tickets.length === 0) {
      throw new Error('No tickets found');
    }

    const eventIds = [...new Set(tickets.map(t => (t as any).event_id))];
    const events = await db.find<Event>('events', { id: eventIds, organizer_id: organizerId });

    if (events.length !== eventIds.length) {
      throw new Error('You do not have permission to cancel some of these tickets');
    }

    const cancelledTickets: Ticket[] = [];
    for (const ticket of tickets) {
      if (ticket.status === 'active') {
        await db.update('tickets', ticket.id, { status: 'cancelled' });
        cancelledTickets.push(ticket);

        const event = events.find(e => e.id === ticket.event_id);
        if (event) {
          const updatedTicketTypes = event.ticket_types.map(t => {
            if (t.name === ticket.ticket_type) {
              return {
                ...t,
                sold: Math.max(0, t.sold - ticket.quantity),
                available: t.available + ticket.quantity
              };
            }
            return t;
          });
          await db.update('events', event.id, { ticket_types: updatedTicketTypes });
        }
      }
    }

    return cancelledTickets;
  }
}

export default new TicketService();
