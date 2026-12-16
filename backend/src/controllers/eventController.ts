import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import { db } from '../utils/db';
import { User } from '../types/database';
import { v2 as cloudinary } from 'cloudinary';
import path from 'path';
import fs from 'fs';
import { getLogger } from '../utils/logger';

const log = getLogger('eventController.ts');

interface AuthRequest extends Request {
  user?: User;
}

const eventCategoryLabels: Record<string, string> = {
  music: 'Music',
  sports: 'Sports',
  business: 'Business',
  technology: 'Technology',
  arts: 'Arts & Culture',
  'arts & culture': 'Arts & Culture',
  food: 'Food & Drink',
  'food & drink': 'Food & Drink',
  health: 'Health & Wellness',
  'health & wellness': 'Health & Wellness',
  education: 'Education',
  community: 'Community',
  nightlife: 'Nightlife',
  fashion: 'Fashion',
  'film & media': 'Film & Media',
  charity: 'Charity',
  religion: 'Religion',
  family: 'Family',
  other: 'Other'
};

const normalizeEventCategory = (category: unknown): string => {
  const value = String(category ?? '').trim();
  return eventCategoryLabels[value.toLowerCase()] || value;
};

export const createEvent = async (req: AuthRequest, res: Response) => {
  try {
    log.info('Create event request received');
    log.info('Request body:', req.body);
    log.info('Request files:', req.files);
    log.info('Content-Type:', req.headers['content-type']);

    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET
    });

    const images: string[] = [];
    let featuredImage: string = '';

    const uploadToCloudinary = async (file: any, folder: string) => {
      const localPath = file.path || path.join(__dirname, '../../uploads', file.filename);
      const result = await cloudinary.uploader.upload(localPath, { folder });
      try {
        fs.unlinkSync(localPath);
      } catch {}
      return result.secure_url;
    };

    if (req.files) {
      if (Array.isArray(req.files)) {
        for (const file of req.files as any[]) {
          if (file.fieldname === 'featuredImage') {
            featuredImage = await uploadToCloudinary(file, 'events/featured');
          } else if (file.fieldname === 'images') {
            const url = await uploadToCloudinary(file, 'events/gallery');
            images.push(url);
          }
        }
      } else {
        const filesObj = req.files as { [fieldname: string]: Express.Multer.File[] };

        if (filesObj.featuredImage && filesObj.featuredImage.length > 0) {
          featuredImage = await uploadToCloudinary(filesObj.featuredImage[0], 'events/featured');
        }

        if (filesObj.images && filesObj.images.length > 0) {
          const uploaded = await Promise.all(
            filesObj.images.map((file: any) => uploadToCloudinary(file, 'events/gallery'))
          );
          images.push(...uploaded);
        }
      }
    }

    let eventData: any;

    const isFormData = req.headers['content-type']?.includes('multipart/form-data');
    
    if (isFormData) {
      log.info('Processing FormData request');
      
      let ticketTypes = [];
      let tags = [];
      
      try {
        if (req.body.ticketTypes) {
          ticketTypes = JSON.parse(req.body.ticketTypes);
        }
        if (req.body.tags) {
          tags = JSON.parse(req.body.tags);
        }
      } catch (parseError) {
        log.error('JSON parsing error', { error: parseError });
        return res.status(400).json({ message: 'Invalid JSON data in form' });
      }

      log.info('Raw venue data from FormData:', {
        'venue[name]': req.body['venue[name]'],
        'venue[address]': req.body['venue[address]'],
        'venue[city]': req.body['venue[city]'],
        'venue[state]': req.body['venue[state]'],
        'venue object': req.body.venue,
        'venue direct access': {
          name: req.body.venue?.name,
          address: req.body.venue?.address,
          city: req.body.venue?.city,
          state: req.body.venue?.state
        },
        'all body keys': Object.keys(req.body)
      });

      let venue;
      if (req.body.venue && typeof req.body.venue === 'object') {
        venue = {
          venue: req.body.venue.name,
          address: req.body.venue.address,
          city: req.body.venue.city,
          state: req.body.venue.state
        };
      } else {
        venue = {
          venue: req.body['venue[name]'],
          address: req.body['venue[address]'],
          city: req.body['venue[city]'],
          state: req.body['venue[state]']
        };
      }

      log.info('Parsed venue from FormData:', venue);

      const featuredFlag = ['true', '1', 'on', 'yes'].includes(String(req.body.featured).toLowerCase());

      const totalTickets = ticketTypes.reduce((sum: number, tt: any) => sum + (tt.quantity || 0), 0);

      eventData = {
        title: req.body.title,
        description: req.body.description,
        category: normalizeEventCategory(req.body.category),
        date: req.body.date,
        end_date: req.body.endDate,
        time: req.body.time,
        location: venue,
        ticket_types: ticketTypes,
        tags: tags,
        status: req.body.status || 'draft',
        organizer_id: req.user?.id,
        featured: featuredFlag,
        featured_image: featuredImage,
        images: images,
        total_tickets: totalTickets,
        sold_tickets: 0,
        revenue: 0,
        visibility: 'public',
        analytics: { views: 0, uniqueViews: 0, totalTicketsSold: 0, revenue: 0 },
        audit_log: []
      };

      if (req.user?.agency_details && (req.user.agency_details as any)?.isApproved) {
        eventData.is_approved = true;
        eventData.status = 'published';
      }
    } else {
      log.info('Processing JSON request');

      const ticketTypes = req.body.ticketTypes || [];
      const totalTickets = ticketTypes.reduce((sum: number, tt: any) => sum + (tt.quantity || 0), 0);

      eventData = {
        title: req.body.title,
        description: req.body.description,
        category: normalizeEventCategory(req.body.category),
        event_type: req.body.eventType || 'physical',
        date: req.body.date,
        end_date: req.body.endDate,
        time: req.body.time,
        location: req.body.venue || req.body.location,
        ticket_types: ticketTypes,
        tags: req.body.tags || [],
        status: req.body.status || 'draft',
        visibility: req.body.visibility || 'public',
        organizer_id: req.user?.id,
        featured_image: featuredImage || req.body.featuredImage || '',
        images: images,
        featured: req.body.featured || false,
        total_tickets: totalTickets,
        sold_tickets: 0,
        revenue: 0,
        analytics: { views: 0, uniqueViews: 0, totalTicketsSold: 0, revenue: 0 },
        audit_log: []
      };

      if (req.user?.agency_details && (req.user.agency_details as any)?.isApproved) {
        eventData.is_approved = true;
        eventData.status = 'published';
      }
    }

    log.info('Event data to create:', eventData);

    const event = await db.create('events', eventData, '*, organizer:organizer_id(first_name, last_name, email, agency_details)');

    log.info('Event created successfully:', (event as any)?.id);

    res.status(201).json({
      success: true,
      event
    });
  } catch (error: any) {
    log.error('Create event error', { error });
    res.status(500).json({ 
      message: 'Server error',
      error: error.message,
      details: error.errors || error
    });
  }
};

export const getEvents = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const filters: string[] = [];
    const params: any[] = [];
    const add = (sql: string, value: any) => { params.push(value); filters.push(sql.replace('?', `$${params.length}`)); };

    if (req.query.organizer === 'me') {
      const user = (req as AuthRequest).user;
      if (!user) {
        return res.status(401).json({ message: 'Authorization required' });
      }
      add('organizer_id = ?', user.id);
    } else if (req.query.status && req.query.approval) {
      add('status = ?', req.query.status);
      if (req.query.approval === 'pending') {
        add('is_approved = ?', false);
      } else if (req.query.approval === 'approved') {
        add('is_approved = ?', true);
      }
    } else {
      add('status = ?', 'published');
      add('is_approved = ?', true);
    }

    if (req.query.search) {
      const searchTerm = `%${req.query.search}%`;
      params.push(searchTerm);
      params.push(searchTerm);
      filters.push(`(title ILIKE $${params.length - 1} OR description ILIKE $${params.length})`);
    }

    const categoryParam = req.query.categories ?? req.query.category;
    const categoryValues = (Array.isArray(categoryParam) ? categoryParam : String(categoryParam || '').split(','))
      .map(value => String(value).trim())
      .filter(Boolean);
    if (categoryValues.length) {
      params.push(categoryValues);
      filters.push(`category::text = ANY($${params.length}::text[])`);
    }

    if (req.query.date) {
      const day = new Date(req.query.date as string);
      if (Number.isNaN(day.getTime())) return res.status(400).json({ message: 'Invalid date filter' });
      const startDate = new Date(day.getFullYear(), day.getMonth(), day.getDate());
      const endDate = new Date(startDate.getTime() + 86400000);
      add('date >= ?', startDate.toISOString());
      add('date < ?', endDate.toISOString());
    }

    if (req.query.city) {
      add("location->>'city' ILIKE ?", `%${req.query.city}%`);
    }

    if (req.query.status && req.query.organizer === 'me') add('status = ?', req.query.status);

    const where = filters.length ? ` WHERE ${filters.join(' AND ')}` : '';
    const [rows, countResult] = await Promise.all([
      db.query(`SELECT * FROM events${where} ORDER BY date ASC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
        [...params, limit, skip]),
      db.query(`SELECT COUNT(*)::bigint AS count FROM events${where}`, params),
    ]);
    const events = await db.find('events', { id: rows.rows.map((event: any) => event.id) }, {
      select: '*, organizer:organizer_id(first_name, last_name, agency_details)',
    });
    const eventById = new Map(events.map((event: any) => [event.id, event]));
    const orderedEvents = rows.rows.map((event: any) => eventById.get(event.id));
    const count = Number(countResult.rows[0]?.count || 0);

    res.json({
      success: true,
      events: orderedEvents,
      pagination: {
        page,
        pages: count ? Math.ceil(count / limit) : 0,
        total: count
      }
    });
  } catch (error) {
    log.error('Get events error', { error });
    res.status(500).json({ message: 'Server error' });
  }
};

export const getEvent = async (req: Request, res: Response) => {
  try {
    const event = await db.findById('events', req.params.id, '*, organizer:organizer_id(first_name, last_name, email, agency_details)');

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.json({
      success: true,
      event
    });
  } catch (error) {
    log.error('Get event error', { error });
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateEvent = async (req: AuthRequest, res: Response) => {
  try {
    const event = await db.findById('events', req.params.id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const e = event as any;
    if (e.organizer_id !== req.user?.id) {
      return res.status(403).json({ message: 'Not authorized to update this event' });
    }

    const allowedFields: Record<string, any> = {};
    const fieldMap: Record<string, string> = {
      title: 'title',
      description: 'description',
      category: 'category',
      eventType: 'event_type',
      date: 'date',
      time: 'time',
      endDate: 'end_date',
      featuredImage: 'featured_image',
      images: 'images',
      venue: 'location',
      ticketTypes: 'ticket_types',
      visibility: 'visibility',
      tags: 'tags'
    };
    for (const [clientKey, dbKey] of Object.entries(fieldMap)) {
      if (req.body[clientKey] !== undefined) {
        allowedFields[dbKey] = dbKey === 'category'
          ? normalizeEventCategory(req.body[clientKey])
          : req.body[clientKey];
      }
    }

    const updatedEvent = await db.update('events', req.params.id, allowedFields, '*, organizer:organizer_id(first_name, last_name, agency_details)');

    res.json({
      success: true,
      event: updatedEvent
    });
  } catch (error) {
    log.error('Update event error', { error });
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateEventStatus = async (req: AuthRequest, res: Response) => {
  try {
    const { status } = req.body;
    const validStatuses = ['draft', 'published', 'cancelled', 'ended'];
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const event = await db.findById('events', req.params.id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const e = event as any;
    if (e.organizer_id !== req.user?.id && (req.user as any)?.role !== 'owner') {
      return res.status(403).json({ message: 'Not authorized to update this event' });
    }

    if (status === 'published' && !e.is_approved && (req.user as any)?.role !== 'owner') {
      return res.status(403).json({ message: 'Event approval is required before publishing' });
    }

    await db.update('events', req.params.id, { status });

    const updatedEvent = await db.findById('events', req.params.id);

    res.json({
      success: true,
      message: `Event status updated to ${status}`,
      event: updatedEvent
    });
  } catch (error) {
    log.error('Update event status error', { error });
    res.status(500).json({ message: 'Server error' });
  }
};

export const deleteEvent = async (req: AuthRequest, res: Response) => {
  try {
    const event = await db.findById('events', req.params.id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const e = event as any;
    if (e.organizer_id !== req.user?.id && (req.user as any)?.role !== 'owner') {
      return res.status(403).json({ message: 'Not authorized to delete this event' });
    }

    await db.delete_('events', req.params.id);

    res.json({
      success: true,
      message: 'Event deleted successfully'
    });
  } catch (error) {
    log.error('Delete event error', { error });
    res.status(500).json({ message: 'Server error' });
  }
};

export const approveEvent = async (req: Request, res: Response) => {
  try {
    const event = await db.update('events', req.params.id, { 
      is_approved: true,
      status: 'published'
    }, '*, organizer:organizer_id(first_name, last_name, agency_details)');

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.json({
      success: true,
      event
    });
  } catch (error) {
    log.error('Approve event error', { error });
    res.status(500).json({ message: 'Server error' });
  }
};

export const getFeaturedEvents = async (req: Request, res: Response) => {
  try {
    const events = await db.find('events', {
      featured: true,
      status: 'published',
      is_approved: true,
      date: { $gte: new Date().toISOString() }
    }, {
      sort: { column: 'date', ascending: true },
      range: [0, 5],
      select: '*, organizer:organizer_id(first_name, last_name, agency_details)'
    });

    res.json({
      success: true,
      events
    });
  } catch (error) {
    log.error('Get featured events error', { error });
    res.status(500).json({ message: 'Server error' });
  }
};

export const getTrendingEvents = async (req: Request, res: Response) => {
  try {
    const events = await db.find('events', {
      status: 'published',
      is_approved: true
    }, {
      sort: { column: 'created_at', ascending: false },
      range: [0, 9],
      select: '*, organizer:organizer_id(first_name, last_name, agency_details)'
    });

    // Sort by sold_tickets descending (client-side since JSONB sorting is complex)
    const sorted = (events as any[]).sort((a, b) => (b.sold_tickets || 0) - (a.sold_tickets || 0));

    res.json({
      success: true,
      events: sorted
    });
  } catch (error) {
    log.error('Get trending events error', { error });
    res.status(500).json({ message: 'Server error' });
  }
};

export const getEventsByCategory = async (req: Request, res: Response) => {
  try {
    const { category } = req.params;
    const events = await db.find('events', {
      category,
      status: 'published',
      is_approved: true,
      date: { $gte: new Date().toISOString() }
    }, {
      sort: { column: 'date', ascending: true },
      range: [0, 11],
      select: '*, organizer:organizer_id(first_name, last_name, agency_details)'
    });

    res.json({
      success: true,
      events
    });
  } catch (error) {
    log.error('Get events by category error', { error });
    res.status(500).json({ message: 'Server error' });
  }
};

export const getSimilarEvents = async (req: Request, res: Response) => {
  try {
    const currentEvent = await db.findById('events', req.params.id);

    if (!currentEvent) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const e = currentEvent as any;
    const tags = e.tags || [];

    const result = await db.query(
      `SELECT id FROM events
       WHERE id <> $1 AND (category = $2 OR tags && $3::text[])
         AND status = 'published' AND is_approved = true AND date >= NOW()
       ORDER BY date ASC LIMIT 6`,
      [req.params.id, e.category, tags],
    );
    const similar = await db.find('events', { id: result.rows.map(row => row.id) }, {
      select: '*, organizer:organizer_id(first_name, last_name)',
    });
    const byId = new Map(similar.map((event: any) => [event.id, event]));
    const similarEvents = result.rows.map(row => byId.get(row.id)).filter(Boolean);

    res.json({
      success: true,
      events: similarEvents || []
    });
  } catch (error) {
    log.error('Get similar events error', { error });
    res.status(500).json({ message: 'Server error' });
  }
};

export const getEventReviews = async (req: Request, res: Response) => {
  try {
    const mockReviews = {
      reviews: [],
      averageRating: 0,
      totalReviews: 0,
      ratingDistribution: {
        5: 0,
        4: 0,
        3: 0,
        2: 0,
        1: 0
      }
    };

    res.json({
      success: true,
      ...mockReviews
    });
  } catch (error) {
    log.error('Get event reviews error', { error });
    res.status(500).json({ message: 'Server error' });
  }
};

export const getUpcomingEvents = async (req: Request, res: Response) => {
  try {
    const now = new Date().toISOString();
    const events = await db.find('events', {
      status: 'published',
      is_approved: true,
      date: { $gte: now }
    }, {
      sort: { column: 'date', ascending: true },
      select: '*, organizer:organizer_id(first_name, last_name, agency_details)'
    });

    res.json({ success: true, events });
  } catch (error) {
    log.error('Get upcoming events error', { error });
    res.status(500).json({ message: 'Server error' });
  }
};

export const getPastEvents = async (req: Request, res: Response) => {
  try {
    const now = new Date().toISOString();

    const result = await db.query(
      `SELECT id FROM events WHERE is_approved = true
       AND (date < $1 OR end_date < $1 OR status = 'ended') ORDER BY date DESC`,
      [now],
    );
    const found = await db.find('events', { id: result.rows.map(row => row.id) }, {
      select: '*, organizer:organizer_id(first_name, last_name, agency_details)',
    });
    const byId = new Map(found.map((event: any) => [event.id, event]));
    const events = result.rows.map(row => byId.get(row.id)).filter(Boolean);

    res.json({ success: true, events });
  } catch (error) {
    log.error('Get past events error', { error });
    res.status(500).json({ message: 'Server error' });
  }
};
