import { db } from '../utils/db';
import { Event, TeamMember } from '../models';
import { getLogger } from '../utils/logger';

const log = getLogger('EventService.ts');

type EventStatus = 'draft' | 'published' | 'sold_out' | 'ended' | 'cancelled';

interface StateTransition {
  from: EventStatus[];
  to: EventStatus;
  validate?: (event: Event) => { valid: boolean; error?: string };
}

interface StatusChangeAudit {
  action: 'status_change';
  userId: string;
  oldStatus: EventStatus;
  newStatus: EventStatus;
  timestamp: Date;
  reason?: string;
}

export interface CreateEventRequest {
  title: string;
  description: string;
  category: string;
  eventType: 'physical' | 'online' | 'hybrid';
  date: Date;
  endDate?: Date;
  time: string;
  location: {
    venue?: string;
    address?: string;
    city?: string;
    state?: string;
    coordinates?: { lat: number; lng: number };
    onlineLink?: string;
  };
  featuredImage: string;
  images?: string[];
  ticketTypes: {
    name: string;
    description?: string;
    price: number;
    currency?: string;
    quantity: number;
    saleStartDate?: Date;
    saleEndDate?: Date;
    benefits?: string[];
  }[];
  visibility?: 'public' | 'private';
  tags?: string[];
}

export interface UpdateEventRequest {
  title?: string;
  description?: string;
  category?: string;
  eventType?: 'physical' | 'online' | 'hybrid';
  date?: Date;
  endDate?: Date;
  time?: string;
  location?: {
    venue?: string;
    address?: string;
    city?: string;
    state?: string;
    coordinates?: { lat: number; lng: number };
    onlineLink?: string;
  };
  featuredImage?: string;
  images?: string[];
  ticketTypes?: {
    name: string;
    description?: string;
    price: number;
    currency?: string;
    quantity: number;
    saleStartDate?: Date;
    saleEndDate?: Date;
    benefits?: string[];
    isActive?: boolean;
  }[];
  visibility?: 'public' | 'private';
  tags?: string[];
}

export interface SearchCriteria {
  category?: string;
  eventType?: 'physical' | 'online' | 'hybrid';
  dateFrom?: Date;
  dateTo?: Date;
  location?: { city?: string; state?: string };
  tags?: string[];
  status?: string[];
  visibility?: 'public' | 'private';
  organizer?: string;
  limit?: number;
  offset?: number;
  sortBy?: 'date' | 'created' | 'title' | 'popularity';
  sortOrder?: 'asc' | 'desc';
}

export interface EventSearchResult {
  events: Event[];
  total: number;
  hasMore: boolean;
}

export class EventService {
  private readonly stateTransitions: StateTransition[] = [
    {
      from: ['draft'],
      to: 'published',
      validate: (event) => {
        const { valid, errors } = this.canPublish(event);
        return { valid, error: valid ? undefined : errors.join(', ') };
      }
    },
    {
      from: ['published'],
      to: 'sold_out',
      validate: (event) => {
        const hasAvailableTickets = event.ticket_types.some(
          type => type.available > 0
        );
        return {
          valid: !hasAvailableTickets,
          error: hasAvailableTickets ? 'Tickets are still available' : undefined
        };
      }
    },
    {
      from: ['published', 'sold_out', 'ended'],
      to: 'cancelled',
      validate: (event) => {
        const now = new Date();
        const eventEnd = event.end_date || event.date;
        return {
          valid: now < new Date(eventEnd),
          error: now >= new Date(eventEnd) ? 'Cannot cancel an event that has already ended' : undefined
        };
      }
    },
    {
      from: ['draft', 'published', 'sold_out', 'cancelled'],
      to: 'draft',
      validate: () => ({ valid: true })
    }
  ];

  private canPublish(event: Event): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    if (!event.title) errors.push('Title is required');
    if (!event.description) errors.push('Description is required');
    if (!event.category) errors.push('Category is required');
    if (!event.event_type) errors.push('Event type is required');
    if (!event.date) errors.push('Date is required');
    if (!event.time) errors.push('Time is required');
    if (!event.featured_image) errors.push('Featured image is required');
    if (!event.ticket_types || event.ticket_types.length === 0) {
      errors.push('At least one ticket type is required');
    }
    return { valid: errors.length === 0, errors };
  }

  private validateStateTransition(
    currentStatus: EventStatus,
    newStatus: EventStatus,
    event: Event
  ): { valid: boolean; error?: string } {
    if (currentStatus === newStatus) return { valid: true };
    const transition = this.stateTransitions.find(
      t => t.to === newStatus && t.from.includes(currentStatus)
    );
    if (!transition) {
      return {
        valid: false,
        error: `Invalid state transition from ${currentStatus} to ${newStatus}`
      };
    }
    return transition.validate ? transition.validate(event) : { valid: true };
  }

  async updateEventStatusWithAudit(
    eventId: string,
    newStatus: EventStatus,
    userId: string,
    reason?: string
  ): Promise<Event> {
    const event = await db.findById<Event>('events', eventId);
    if (!event) {
      throw new Error('Event not found or access denied');
    }

    const isOrganizer = event.organizer_id === userId;
    const isTeamAdmin = await db.findOne<TeamMember>('team_members', {
      event_id: eventId,
      user_id: userId,
      role: 'admin',
      status: 'active'
    });
    if (!isOrganizer && !isTeamAdmin) {
      throw new Error('Event not found or access denied');
    }

    const { valid, error } = this.validateStateTransition(
      event.status as EventStatus,
      newStatus,
      event
    );

    if (!valid) {
      throw new Error(`Cannot update status: ${error}`);
    }

    const oldStatus = event.status as EventStatus;
    const auditEntry: StatusChangeAudit = {
      action: 'status_change',
      userId,
      oldStatus,
      newStatus,
      timestamp: new Date(),
      reason
    };

    const auditLog = [...(event.audit_log || []), auditEntry];

    const updatedEvent = await db.update<Event>('events', eventId, {
      status: newStatus,
      audit_log: auditLog
    });

    if (!updatedEvent) {
      throw new Error('Failed to update event status');
    }

    return updatedEvent;
  }

  async createEvent(organizerId: string, eventData: CreateEventRequest): Promise<Event> {
    try {
      const savedEvent = await db.create<Event>('events', {
        title: eventData.title,
        description: eventData.description,
        category: eventData.category,
        event_type: eventData.eventType,
        date: eventData.date,
        end_date: eventData.endDate || null,
        time: eventData.time,
        location: eventData.location,
        organizer_id: organizerId,
        featured_image: eventData.featuredImage,
        images: eventData.images || [],
        ticket_types: eventData.ticketTypes.map(t => ({
          ...t,
          currency: t.currency || 'UGX',
          sold: 0,
          available: t.quantity,
          isActive: true
        })),
        status: 'draft',
        visibility: eventData.visibility || 'public',
        tags: eventData.tags || [],
        analytics: { views: 0, uniqueViews: 0, totalTicketsSold: 0, revenue: 0 },
        is_approved: false,
        featured: false,
        total_tickets: 0,
        sold_tickets: 0,
        revenue: 0,
        audit_log: []
      });

      if (!savedEvent) {
        throw new Error('Failed to create event');
      }

      await this.initializeEventAnalytics(savedEvent.id);

      return savedEvent;
    } catch (error: any) {
      throw new Error(`Event creation failed: ${error.message}`);
    }
  }

  async updateEvent(eventId: string, organizerId: string, updates: UpdateEventRequest): Promise<Event> {
    const event = await db.findOne<Event>('events', { id: eventId, organizer_id: organizerId });
    if (!event) {
      throw new Error('Event not found or you do not have permission to update it');
    }

    if (event.status === 'published' || event.status === 'sold_out') {
      const restrictedFields = ['eventType', 'date', 'ticketTypes'];
      const hasRestrictedUpdates = restrictedFields.some(field => (updates as any)[field] !== undefined);
      if (hasRestrictedUpdates) {
        throw new Error('Cannot modify date, event type, or ticket types of published events');
      }
    }

    const dbUpdates: Record<string, any> = {};
    if (updates.title !== undefined) dbUpdates.title = updates.title;
    if (updates.description !== undefined) dbUpdates.description = updates.description;
    if (updates.category !== undefined) dbUpdates.category = updates.category;
    if (updates.eventType !== undefined) dbUpdates.event_type = updates.eventType;
    if (updates.date !== undefined) dbUpdates.date = updates.date;
    if (updates.endDate !== undefined) dbUpdates.end_date = updates.endDate;
    if (updates.time !== undefined) dbUpdates.time = updates.time;
    if (updates.location !== undefined) dbUpdates.location = updates.location;
    if (updates.featuredImage !== undefined) dbUpdates.featured_image = updates.featuredImage;
    if (updates.images !== undefined) dbUpdates.images = updates.images;
    if (updates.ticketTypes !== undefined) dbUpdates.ticket_types = updates.ticketTypes;
    if (updates.visibility !== undefined) dbUpdates.visibility = updates.visibility;
    if (updates.tags !== undefined) dbUpdates.tags = updates.tags;

    const updatedEvent = await db.update<Event>('events', eventId, dbUpdates);
    if (!updatedEvent) {
      throw new Error('Failed to update event');
    }

    return updatedEvent;
  }

  async publishEvent(
    eventId: string,
    organizerId: string,
    publishOptions: { notifyAttendees?: boolean; publishToSocialMedia?: boolean; reason?: string } = {}
  ): Promise<Event> {
    const event = await db.findById<Event>('events', eventId);
    if (!event) {
      throw new Error('Event not found');
    }

    const canPublish = await this.hasEventPermission(eventId, organizerId, 'publish_events');
    if (!canPublish) {
      throw new Error('You do not have permission to publish this event');
    }

    const now = new Date();
    const eventStart = new Date(event.date);
    if (eventStart <= now) {
      throw new Error('Cannot publish an event that has already started');
    }

    if (!event.ticket_types || event.ticket_types.length === 0) {
      throw new Error('Cannot publish event without ticket types');
    }

    const hasActiveTickets = event.ticket_types.some(type => {
      const saleStart = type.saleStartDate ? new Date(type.saleStartDate) : new Date(0);
      const saleEnd = type.saleEndDate ? new Date(type.saleEndDate) : new Date('2100-01-01');
      return type.isActive && saleStart <= now && saleEnd >= now && type.quantity > 0;
    });

    if (!hasActiveTickets) {
      throw new Error('Cannot publish event without active ticket types');
    }

    return this.updateEventStatusWithAudit(
      eventId,
      'published',
      organizerId,
      publishOptions.reason || 'Event published by organizer'
    );
  }

  async deleteEvent(eventId: string, organizerId: string): Promise<void> {
    const event = await db.findOne<Event>('events', { id: eventId, organizer_id: organizerId });
    if (!event) {
      throw new Error('Event not found or you do not have permission to delete it');
    }
    if (event.status !== 'draft') {
      throw new Error('Can only delete draft events');
    }

    await Promise.all([
      db.delete_('events', eventId),
      db.deleteMany('event_analytics', { event_id: eventId }),
      db.deleteMany('team_members', { event_id: eventId })
    ]);
  }

  async getEvent(eventId: string, viewerInfo?: { userId?: string; ipAddress?: string }): Promise<Event | null> {
    const event = await db.findById<Event>('events', eventId, '*, organizer:organizer_id(first_name, last_name, email)');
    if (!event) return null;
    if (viewerInfo) {
      await this.trackEventView(eventId, viewerInfo);
    }
    return event;
  }

  async getEventsByOrganizer(organizerId: string, includePrivate: boolean = true): Promise<Event[]> {
    const query: Record<string, any> = { organizer_id: organizerId };
    if (!includePrivate) {
      query.visibility = 'public';
    }

    return db.find<Event>('events', query, {
      sort: { column: 'created_at', ascending: false },
      select: '*, organizer:organizer_id(first_name, last_name, email)'
    });
  }

  async searchEvents(criteria: SearchCriteria): Promise<EventSearchResult> {
    const query: Record<string, any> = {};

    if (!criteria.organizer) {
      query.visibility = 'public';
      query.status = ['published', 'sold_out'];
    }

    if (criteria.category) query.category = criteria.category;
    if (criteria.eventType) query.event_type = criteria.eventType;

    if (criteria.dateFrom || criteria.dateTo) {
      const dateFilter: Record<string, any> = {};
      if (criteria.dateFrom) dateFilter.$gte = criteria.dateFrom;
      if (criteria.dateTo) dateFilter.$lte = criteria.dateTo;
      query.date = dateFilter;
    }

    if (criteria.location?.city) {
      query['location->>city'] = `%${criteria.location.city}%`;
    }
    if (criteria.location?.state) {
      query['location->>state'] = `%${criteria.location.state}%`;
    }

    if (criteria.tags && criteria.tags.length > 0) {
      query.tags = criteria.tags;
    }

    if (criteria.status && criteria.status.length > 0) {
      query.status = criteria.status;
    }

    if (criteria.organizer) {
      query.organizer_id = criteria.organizer;
    }

    if (criteria.visibility) {
      query.visibility = criteria.visibility;
    }

    let sort: { column: string; ascending: boolean } | undefined;
    if (criteria.sortBy) {
      switch (criteria.sortBy) {
        case 'date':
          sort = { column: 'date', ascending: criteria.sortOrder !== 'desc' };
          break;
        case 'created':
          sort = { column: 'created_at', ascending: criteria.sortOrder !== 'desc' };
          break;
        case 'title':
          sort = { column: 'title', ascending: criteria.sortOrder !== 'desc' };
          break;
        case 'popularity':
          sort = { column: 'analytics->>views', ascending: criteria.sortOrder !== 'desc' };
          break;
      }
    } else {
      sort = { column: 'date', ascending: true };
    }

    const limit = criteria.limit || 20;
    const offset = criteria.offset || 0;

    const [events, total] = await Promise.all([
      db.find<Event>('events', query, {
        sort,
        range: [offset, offset + limit - 1],
        select: '*, organizer:organizer_id(first_name, last_name, email)'
      }),
      db.count('events', query)
    ]);

    return {
      events,
      total,
      hasMore: offset + events.length < total
    };
  }

  async updateEventStatus(eventId: string, userId?: string, reason?: string): Promise<Event> {
    const event = await db.findById<Event>('events', eventId);
    if (!event) {
      throw new Error('Event not found');
    }

    const now = new Date();
    let statusChanged = false;
    let newStatus = event.status;

    if (event.status === 'published' || event.status === 'sold_out') {
      const eventEndTime = event.end_date || event.date;
      if (new Date(eventEndTime) < now) {
        newStatus = 'ended';
        statusChanged = true;
      }
    }

    if (event.status === 'published') {
      const allSoldOut = event.ticket_types.every(ticket => ticket.available <= 0);
      if (allSoldOut) {
        newStatus = 'sold_out';
        statusChanged = true;
      }
    }

    if (statusChanged) {
      const updated = await db.update<Event>('events', eventId, { status: newStatus });
      return updated || event;
    }

    return event;
  }

  private async trackEventView(eventId: string, viewerInfo: { userId?: string; ipAddress?: string }): Promise<void> {
    try {
      const event = await db.findById<Event>('events', eventId);
      if (!event) return;

      const analytics = {
        ...event.analytics,
        views: (event.analytics?.views || 0) + 1
      };
      if (viewerInfo.userId) {
        analytics.uniqueViews = (analytics.uniqueViews || 0) + 1;
      }

      await db.update('events', eventId, { analytics });
    } catch (error) {
      log.error('Failed to track event view', { error });
    }
  }

  private async initializeEventAnalytics(eventId: string): Promise<void> {
    try {
      await db.create('event_analytics', {
        event_id: eventId,
        date: new Date().toISOString(),
        metrics: {
          views: 0,
          uniqueViews: 0,
          ticketsSold: 0,
          revenue: 0,
          conversionRate: 0,
          topTrafficSources: [],
          demographicData: { ageGroups: [], locations: [] }
        }
      });
    } catch (error) {
      log.error('Failed to initialize event analytics', { error });
    }
  }

  async hasEventPermission(eventId: string, userId: string, requiredPermission?: string): Promise<boolean> {
    const event = await db.findOne<Event>('events', { id: eventId, organizer_id: userId });
    if (event) return true;

    if (requiredPermission) {
      const teamMembers = await db.find<TeamMember>('team_members', {
        event_id: eventId,
        user_id: userId,
        status: 'active'
      });
      return teamMembers.some(tm => tm.permissions.includes(requiredPermission));
    }

    return false;
  }
}

export default new EventService();
