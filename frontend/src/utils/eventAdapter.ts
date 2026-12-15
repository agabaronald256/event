type ApiObject = Record<string, any>;

const isObject = (value: unknown): value is ApiObject =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

const normalizeEvent = (event: ApiObject): ApiObject => {
  const normalized: ApiObject = { ...event };
  normalized._id = normalized._id || normalized.id;
  normalized.eventType = normalized.eventType || normalized.event_type;
  normalized.endDate = normalized.endDate || normalized.end_date || undefined;
  normalized.startTime = normalized.startTime || normalized.time || '';
  normalized.featuredImage = normalized.featuredImage || normalized.featured_image || '';
  normalized.ticketTypes = normalized.ticketTypes || normalized.ticket_types || [];
  normalized.isApproved = normalized.isApproved ?? normalized.is_approved;
  normalized.totalTickets = normalized.totalTickets ?? normalized.total_tickets ?? 0;
  normalized.soldTickets = normalized.soldTickets ?? normalized.sold_tickets ?? 0;

  const rawVenue = normalized.venue || normalized.location || {};
  normalized.venue = {
    ...rawVenue,
    name: rawVenue.name || rawVenue.venue || 'Venue to be announced',
    city: rawVenue.city || rawVenue.state || '',
    state: rawVenue.state || rawVenue.city || '',
  };

  if (isObject(normalized.organizer)) {
    const organizer = normalized.organizer;
    normalized.organizer = {
      ...organizer,
      name: organizer.name || [organizer.first_name, organizer.last_name].filter(Boolean).join(' ') || 'Event organizer',
    };
  }

  return normalized;
};

/** Adds the event aliases used by the existing React views to PostgreSQL API rows. */
export const normalizeApiPayload = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(normalizeApiPayload);
  if (!isObject(value)) return value;

  const isEvent = Boolean(value.title && value.category && (
    value.event_type || value.eventType || value.ticket_types || value.ticketTypes || value.featured_image ||
    (value.date && (value.location || value.venue))
  ));
  const record = isEvent ? normalizeEvent(value) : value;
  return Object.fromEntries(Object.entries(record).map(([key, child]) => [key, normalizeApiPayload(child)]));
};
