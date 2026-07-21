import fc from 'fast-check';
import mongoose from 'mongoose';
import Event from '../../../models/Event';
import TicketService from '../../../services/TicketService';

/**
 * **Feature: event-management-core, Property 8: Inventory management**
 * 
 * For any ticket purchase, the system should enforce availability limits, 
 * prevent overselling, decrease available quantities on sales, and mark 
 * ticket types as sold out when quantity reaches zero
 * 
 * **Validates: Requirements 4.1, 4.2, 4.4**
 */

describe('Property 8: Inventory management', () => {
  beforeAll(async () => {
    const uri = process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/test';
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(uri);
    }
  });

  afterAll(async () => {
    await Event.deleteMany({});
  });

  afterEach(async () => {
    await Event.deleteMany({});
  });

  // Generators
  const validTitleGen = () => fc.string({ minLength: 1, maxLength: 100 }).filter(s => s.trim().length > 0);
  const validDescriptionGen = () => fc.string({ minLength: 10, maxLength: 500 }).filter(s => s.trim().length >= 10);
  const validCategoryGen = () => fc.constantFrom('music', 'sports', 'business', 'technology', 'arts', 'food', 'health', 'education', 'other');
  const validEventTypeGen = () => fc.constantFrom('physical', 'online', 'hybrid');
  const futureDateGen = () => fc.date({ min: new Date(Date.now() + 86400000), max: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) }).filter(d => !isNaN(d.getTime()));
  const validTimeGen = () => fc.constantFrom('09:00', '10:00', '14:00', '18:00', '20:00');
  const validOrganizerIdGen = () => fc.constant(new mongoose.Types.ObjectId());

  const validTicketTypeGen = (quantity: number) => fc.record({
    name: fc.string({ minLength: 1, maxLength: 50 }).filter(s => s.trim().length > 0),
    description: fc.option(fc.string({ maxLength: 200 }), { nil: undefined }),
    price: fc.nat({ max: 100000 }),
    currency: fc.constantFrom('UGX', 'USD', 'EUR'),
    quantity: fc.constant(quantity),
    saleStartDate: fc.constant(new Date(Date.now() - 86400000)),
    saleEndDate: fc.constant(new Date(Date.now() + 30 * 86400000)),
    benefits: fc.option(fc.array(fc.string({ maxLength: 100 }), { maxLength: 5 }), { nil: undefined })
  });

  const getValidLocation = (eventType: string) => {
    if (eventType === 'online') {
      return { onlineLink: 'https://zoom.us/meeting' };
    } else if (eventType === 'physical') {
      return { venue: 'Test Venue', address: '123 Test St', city: 'Test City', state: 'Test State' };
    } else {
      return { venue: 'Test Venue', address: '123 Test St', city: 'Test City', state: 'Test State', onlineLink: 'https://zoom.us/meeting' };
    }
  };

  const createValidEvent = async (organizerId: mongoose.Types.ObjectId) => {
    const title = fc.sample(validTitleGen(), 1)[0];
    const description = fc.sample(validDescriptionGen(), 1)[0];
    const category = fc.sample(validCategoryGen(), 1)[0];
    const eventType = fc.sample(validEventTypeGen(), 1)[0];
    const date = fc.sample(futureDateGen(), 1)[0];
    const time = fc.sample(validTimeGen(), 1)[0];

    const eventData = {
      title,
      description,
      category,
      eventType,
      date,
      time,
      organizer: organizerId,
      featuredImage: 'https://example.com/image.jpg',
      location: getValidLocation(eventType),
      ticketTypes: [],
      status: 'published' // Must be published to check availability
    };

    const event = new Event(eventData);
    await event.save();
    return event;
  };

  it('should enforce availability limits and prevent overselling', async () => {
    await fc.assert(
      fc.asyncProperty(
        validOrganizerIdGen(),
        fc.integer({ min: 1, max: 100 }),
        fc.integer({ min: 1, max: 50 }),
        async (organizerId, ticketQuantity, requestedQuantity) => {
          const event = await createValidEvent(organizerId);

          // Create a ticket type with limited quantity
          const ticketType = fc.sample(validTicketTypeGen(ticketQuantity), 1)[0];
          
          // First set to draft to add ticket types
          event.status = 'draft';
          await event.save();
          
          const updatedEvent = await TicketService.addTicketTypes(
            event._id.toString(),
            organizerId,
            [ticketType]
          );

          // Publish the event
          updatedEvent.status = 'published';
          await updatedEvent.save();

          const ticketTypeId = updatedEvent.ticketTypes[0]._id!.toString();

          // Check availability
          const isAvailable = await TicketService.checkAvailability(
            event._id.toString(),
            ticketTypeId,
            requestedQuantity
          );

          // Should be available only if requested quantity <= available quantity
          return isAvailable === (requestedQuantity <= ticketQuantity);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should correctly track available quantities', async () => {
    await fc.assert(
      fc.asyncProperty(
        validOrganizerIdGen(),
        fc.integer({ min: 10, max: 100 }),
        async (organizerId, initialQuantity) => {
          const event = await createValidEvent(organizerId);

          // Create a ticket type
          const ticketType = fc.sample(validTicketTypeGen(initialQuantity), 1)[0];
          
          // Set to draft to add ticket types
          event.status = 'draft';
          await event.save();
          
          const updatedEvent = await TicketService.addTicketTypes(
            event._id.toString(),
            organizerId,
            [ticketType]
          );

          // Verify initial quantities are set correctly
          const createdTicketType = updatedEvent.ticketTypes[0];
          return createdTicketType.quantity === initialQuantity &&
                 createdTicketType.sold === 0 &&
                 createdTicketType.available === initialQuantity;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should prevent checking availability for draft events', async () => {
    await fc.assert(
      fc.asyncProperty(
        validOrganizerIdGen(),
        fc.integer({ min: 1, max: 100 }),
        fc.integer({ min: 1, max: 10 }),
        async (organizerId, ticketQuantity, requestedQuantity) => {
          const event = await createValidEvent(organizerId);

          // Create a ticket type but keep event as draft
          const ticketType = fc.sample(validTicketTypeGen(ticketQuantity), 1)[0];
          
          event.status = 'draft';
          await event.save();
          
          const updatedEvent = await TicketService.addTicketTypes(
            event._id.toString(),
            organizerId,
            [ticketType]
          );

          const ticketTypeId = updatedEvent.ticketTypes[0]._id!.toString();

          // Check availability for draft event
          const isAvailable = await TicketService.checkAvailability(
            event._id.toString(),
            ticketTypeId,
            requestedQuantity
          );

          // Should always be false for draft events
          return isAvailable === false;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should prevent checking availability for inactive ticket types', async () => {
    await fc.assert(
      fc.asyncProperty(
        validOrganizerIdGen(),
        fc.integer({ min: 1, max: 100 }),
        fc.integer({ min: 1, max: 10 }),
        async (organizerId, ticketQuantity, requestedQuantity) => {
          const event = await createValidEvent(organizerId);

          // Create a ticket type
          const ticketType = fc.sample(validTicketTypeGen(ticketQuantity), 1)[0];
          
          event.status = 'draft';
          await event.save();
          
          const updatedEvent = await TicketService.addTicketTypes(
            event._id.toString(),
            organizerId,
            [ticketType]
          );

          // Deactivate the ticket type
          const ticketTypeToUpdate = updatedEvent.ticketTypes[0];
          ticketTypeToUpdate.isActive = false;
          await updatedEvent.save();

          // Publish the event
          updatedEvent.status = 'published';
          await updatedEvent.save();

          const ticketTypeId = ticketTypeToUpdate._id!.toString();

          // Check availability for inactive ticket type
          const isAvailable = await TicketService.checkAvailability(
            event._id.toString(),
            ticketTypeId,
            requestedQuantity
          );

          // Should always be false for inactive ticket types
          return isAvailable === false;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should respect sale start and end dates', async () => {
    await fc.assert(
      fc.asyncProperty(
        validOrganizerIdGen(),
        fc.integer({ min: 1, max: 100 }),
        fc.integer({ min: 1, max: 10 }),
        fc.constantFrom('before', 'during', 'after'),
        async (organizerId, ticketQuantity, requestedQuantity, salePhase) => {
          const event = await createValidEvent(organizerId);

          // Create a ticket type with specific sale dates
          const ticketType = fc.sample(validTicketTypeGen(ticketQuantity), 1)[0];
          
          const now = new Date();
          if (salePhase === 'before') {
            ticketType.saleStartDate = new Date(now.getTime() + 86400000); // Tomorrow
            ticketType.saleEndDate = new Date(now.getTime() + 2 * 86400000); // Day after tomorrow
          } else if (salePhase === 'during') {
            ticketType.saleStartDate = new Date(now.getTime() - 86400000); // Yesterday
            ticketType.saleEndDate = new Date(now.getTime() + 86400000); // Tomorrow
          } else { // after
            ticketType.saleStartDate = new Date(now.getTime() - 2 * 86400000); // Two days ago
            ticketType.saleEndDate = new Date(now.getTime() - 86400000); // Yesterday
          }
          
          event.status = 'draft';
          await event.save();
          
          const updatedEvent = await TicketService.addTicketTypes(
            event._id.toString(),
            organizerId,
            [ticketType]
          );

          // Publish the event
          updatedEvent.status = 'published';
          await updatedEvent.save();

          const ticketTypeId = updatedEvent.ticketTypes[0]._id!.toString();

          // Check availability
          const isAvailable = await TicketService.checkAvailability(
            event._id.toString(),
            ticketTypeId,
            requestedQuantity
          );

          // Should only be available during the sale period
          return isAvailable === (salePhase === 'during' && requestedQuantity <= ticketQuantity);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle zero quantity ticket types correctly', async () => {
    await fc.assert(
      fc.asyncProperty(
        validOrganizerIdGen(),
        fc.integer({ min: 1, max: 10 }),
        async (organizerId, requestedQuantity) => {
          const event = await createValidEvent(organizerId);

          // Create a ticket type with zero quantity (sold out)
          const ticketType = fc.sample(validTicketTypeGen(0), 1)[0];
          
          event.status = 'draft';
          await event.save();
          
          const updatedEvent = await TicketService.addTicketTypes(
            event._id.toString(),
            organizerId,
            [ticketType]
          );

          // Publish the event
          updatedEvent.status = 'published';
          await updatedEvent.save();

          const ticketTypeId = updatedEvent.ticketTypes[0]._id!.toString();

          // Check availability
          const isAvailable = await TicketService.checkAvailability(
            event._id.toString(),
            ticketTypeId,
            requestedQuantity
          );

          // Should never be available for zero quantity tickets
          return isAvailable === false;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle non-existent ticket types gracefully', async () => {
    await fc.assert(
      fc.asyncProperty(
        validOrganizerIdGen(),
        fc.integer({ min: 1, max: 10 }),
        async (organizerId, requestedQuantity) => {
          const event = await createValidEvent(organizerId);

          // Use a non-existent ticket type ID
          const fakeTicketTypeId = new mongoose.Types.ObjectId().toString();

          // Check availability for non-existent ticket type
          const isAvailable = await TicketService.checkAvailability(
            event._id.toString(),
            fakeTicketTypeId,
            requestedQuantity
          );

          // Should always be false for non-existent ticket types
          return isAvailable === false;
        }
      ),
      { numRuns: 100 }
    );
  });
});