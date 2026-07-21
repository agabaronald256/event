import fc from 'fast-check';
import mongoose from 'mongoose';
import Event from '../../../models/Event';
import TicketService from '../../../services/TicketService';

/**
 * **Feature: event-management-core, Property 6: Ticket type uniqueness**
 * 
 * For any event, creating multiple ticket types should allow unique names within 
 * that event but reject duplicate names
 * 
 * **Validates: Requirements 3.1**
 */

describe('Property 6: Ticket type uniqueness', () => {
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

  const validTicketTypeNameGen = () => fc.string({ minLength: 1, maxLength: 50 }).filter(s => s.trim().length > 0);
  
  const validTicketTypeGen = (name?: string) => fc.record({
    name: name ? fc.constant(name) : validTicketTypeNameGen(),
    description: fc.option(fc.string({ maxLength: 200 }), { nil: undefined }),
    price: fc.nat({ max: 100000 }),
    currency: fc.constantFrom('UGX', 'USD', 'EUR'),
    quantity: fc.integer({ min: 1, max: 1000 }),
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
      status: 'draft'
    };

    const event = new Event(eventData);
    await event.save();
    return event;
  };

  it('should allow creating ticket types with unique names within an event', async () => {
    await fc.assert(
      fc.asyncProperty(
        validOrganizerIdGen(),
        fc.array(validTicketTypeNameGen(), { minLength: 2, maxLength: 5 }).filter(names => {
          const uniqueNames = new Set(names.map(n => n.toLowerCase()));
          return uniqueNames.size === names.length; // All names are unique
        }),
        async (organizerId, uniqueNames) => {
          const event = await createValidEvent(organizerId);

          // Create ticket types with unique names
          const ticketTypes = [];
          for (const name of uniqueNames) {
            const ticketType = fc.sample(validTicketTypeGen(name), 1)[0];
            ticketTypes.push(ticketType);
          }

          try {
            const updatedEvent = await TicketService.addTicketTypes(
              event._id.toString(),
              organizerId,
              ticketTypes
            );

            // Verify all ticket types were created
            return updatedEvent.ticketTypes.length === uniqueNames.length &&
                   updatedEvent.ticketTypes.every((tt: any) => uniqueNames.includes(tt.name));
          } catch (error) {
            console.error('Unexpected error creating unique ticket types:', error);
            return false;
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should reject creating ticket types with duplicate names within an event', async () => {
    await fc.assert(
      fc.asyncProperty(
        validOrganizerIdGen(),
        validTicketTypeNameGen(),
        async (organizerId, duplicateName) => {
          const event = await createValidEvent(organizerId);

          // Create two ticket types with the same name
          const ticketType1 = fc.sample(validTicketTypeGen(duplicateName), 1)[0];
          const ticketType2 = fc.sample(validTicketTypeGen(duplicateName), 1)[0];

          try {
            await TicketService.addTicketTypes(
              event._id.toString(),
              organizerId,
              [ticketType1, ticketType2]
            );
            return false; // Should have failed
          } catch (error: any) {
            return error.message.includes('unique') || 
                   error.message.includes('duplicate') ||
                   error.message.includes('Ticket type names must be unique');
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should reject adding ticket types with names that already exist in the event', async () => {
    await fc.assert(
      fc.asyncProperty(
        validOrganizerIdGen(),
        validTicketTypeNameGen(),
        async (organizerId, existingName) => {
          const event = await createValidEvent(organizerId);

          // First, create a ticket type
          const firstTicketType = fc.sample(validTicketTypeGen(existingName), 1)[0];
          await TicketService.addTicketTypes(
            event._id.toString(),
            organizerId,
            [firstTicketType]
          );

          // Try to add another ticket type with the same name
          const duplicateTicketType = fc.sample(validTicketTypeGen(existingName), 1)[0];

          try {
            await TicketService.addTicketTypes(
              event._id.toString(),
              organizerId,
              [duplicateTicketType]
            );
            return false; // Should have failed
          } catch (error: any) {
            return error.message.includes('unique') || 
                   error.message.includes('duplicate') ||
                   error.message.includes('Ticket type names must be unique');
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should allow the same ticket type name across different events', async () => {
    await fc.assert(
      fc.asyncProperty(
        validOrganizerIdGen(),
        validOrganizerIdGen(),
        validTicketTypeNameGen(),
        async (organizer1, organizer2, ticketTypeName) => {
          // Create two different events
          const event1 = await createValidEvent(organizer1);
          const event2 = await createValidEvent(organizer2);

          const ticketType1 = fc.sample(validTicketTypeGen(ticketTypeName), 1)[0];
          const ticketType2 = fc.sample(validTicketTypeGen(ticketTypeName), 1)[0];

          try {
            // Create ticket type with same name in both events
            const updatedEvent1 = await TicketService.addTicketTypes(
              event1._id.toString(),
              organizer1,
              [ticketType1]
            );

            const updatedEvent2 = await TicketService.addTicketTypes(
              event2._id.toString(),
              organizer2,
              [ticketType2]
            );

            // Both should succeed
            return updatedEvent1.ticketTypes.length === 1 &&
                   updatedEvent2.ticketTypes.length === 1 &&
                   updatedEvent1.ticketTypes[0].name === ticketTypeName &&
                   updatedEvent2.ticketTypes[0].name === ticketTypeName;
          } catch (error) {
            console.error('Unexpected error creating same ticket type name across events:', error);
            return false;
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle case-insensitive uniqueness validation', async () => {
    await fc.assert(
      fc.asyncProperty(
        validOrganizerIdGen(),
        fc.string({ minLength: 1, maxLength: 20 }).filter(s => s.trim().length > 0),
        async (organizerId, baseName) => {
          const event = await createValidEvent(organizerId);

          // Create ticket types with same name but different cases
          const lowerCaseName = baseName.toLowerCase();
          const upperCaseName = baseName.toUpperCase();
          const mixedCaseName = baseName.charAt(0).toUpperCase() + baseName.slice(1).toLowerCase();

          const ticketType1 = fc.sample(validTicketTypeGen(lowerCaseName), 1)[0];
          const ticketType2 = fc.sample(validTicketTypeGen(upperCaseName), 1)[0];
          const ticketType3 = fc.sample(validTicketTypeGen(mixedCaseName), 1)[0];

          try {
            await TicketService.addTicketTypes(
              event._id.toString(),
              organizerId,
              [ticketType1, ticketType2, ticketType3]
            );
            return false; // Should have failed due to case-insensitive duplicates
          } catch (error: any) {
            return error.message.includes('unique') || 
                   error.message.includes('duplicate') ||
                   error.message.includes('Ticket type names must be unique');
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should prevent updating ticket type to a name that already exists', async () => {
    await fc.assert(
      fc.asyncProperty(
        validOrganizerIdGen(),
        validTicketTypeNameGen(),
        validTicketTypeNameGen(),
        async (organizerId, name1, name2) => {
          // Ensure names are different
          if (name1.toLowerCase() === name2.toLowerCase()) {
            return true; // Skip this test case
          }

          const event = await createValidEvent(organizerId);

          // Create two ticket types with different names
          const ticketType1 = fc.sample(validTicketTypeGen(name1), 1)[0];
          const ticketType2 = fc.sample(validTicketTypeGen(name2), 1)[0];

          const updatedEvent = await TicketService.addTicketTypes(
            event._id.toString(),
            organizerId,
            [ticketType1, ticketType2]
          );

          // Try to update the second ticket type to have the same name as the first
          const ticketTypeId = updatedEvent.ticketTypes[1]._id!.toString();

          try {
            await TicketService.updateTicketType(
              event._id.toString(),
              ticketTypeId,
              organizerId,
              { name: name1 }
            );
            return false; // Should have failed
          } catch (error: any) {
            return error.message.includes('unique') || 
                   error.message.includes('duplicate') ||
                   error.message.includes('Ticket type name must be unique');
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});