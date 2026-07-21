import fc from 'fast-check';
import mongoose from 'mongoose';
import Event from '../../../models/Event';
import TicketService from '../../../services/TicketService';

/**
 * **Feature: event-management-core, Property 7: Ticket pricing flexibility**
 * 
 * For any ticket type, the system should accept both zero prices (free tickets) 
 * and positive prices (paid tickets) with custom amounts
 * 
 * **Validates: Requirements 3.2**
 */

describe('Property 7: Ticket pricing flexibility', () => {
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
  
  const ticketTypeWithPriceGen = (price: number) => fc.record({
    name: validTicketTypeNameGen(),
    description: fc.option(fc.string({ maxLength: 200 }), { nil: undefined }),
    price: fc.constant(price),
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

  it('should accept free tickets with zero price', async () => {
    await fc.assert(
      fc.asyncProperty(
        validOrganizerIdGen(),
        async (organizerId) => {
          const event = await createValidEvent(organizerId);

          // Create a free ticket type
          const freeTicketType = fc.sample(ticketTypeWithPriceGen(0), 1)[0];

          try {
            const updatedEvent = await TicketService.addTicketTypes(
              event._id.toString(),
              organizerId,
              [freeTicketType]
            );

            // Verify the ticket type was created with zero price
            return updatedEvent.ticketTypes.length === 1 &&
                   updatedEvent.ticketTypes[0].price === 0;
          } catch (error) {
            console.error('Unexpected error creating free ticket:', error);
            return false;
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should accept paid tickets with positive prices', async () => {
    await fc.assert(
      fc.asyncProperty(
        validOrganizerIdGen(),
        fc.integer({ min: 1, max: 100000 }),
        async (organizerId, price) => {
          const event = await createValidEvent(organizerId);

          // Create a paid ticket type
          const paidTicketType = fc.sample(ticketTypeWithPriceGen(price), 1)[0];

          try {
            const updatedEvent = await TicketService.addTicketTypes(
              event._id.toString(),
              organizerId,
              [paidTicketType]
            );

            // Verify the ticket type was created with the specified price
            return updatedEvent.ticketTypes.length === 1 &&
                   updatedEvent.ticketTypes[0].price === price;
          } catch (error) {
            console.error('Unexpected error creating paid ticket:', error);
            return false;
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should allow mixing free and paid ticket types in the same event', async () => {
    await fc.assert(
      fc.asyncProperty(
        validOrganizerIdGen(),
        fc.integer({ min: 1, max: 50000 }),
        fc.integer({ min: 50001, max: 100000 }),
        async (organizerId, price1, price2) => {
          const event = await createValidEvent(organizerId);

          // Create multiple ticket types with different prices including free
          const freeTicketType = fc.sample(ticketTypeWithPriceGen(0), 1)[0];
          freeTicketType.name = 'Free Ticket';
          
          const paidTicketType1 = fc.sample(ticketTypeWithPriceGen(price1), 1)[0];
          paidTicketType1.name = 'Regular Ticket';
          
          const paidTicketType2 = fc.sample(ticketTypeWithPriceGen(price2), 1)[0];
          paidTicketType2.name = 'VIP Ticket';

          try {
            const updatedEvent = await TicketService.addTicketTypes(
              event._id.toString(),
              organizerId,
              [freeTicketType, paidTicketType1, paidTicketType2]
            );

            // Verify all ticket types were created with correct prices
            const ticketTypes = updatedEvent.ticketTypes;
            const freeTicket = ticketTypes.find(tt => tt.name === 'Free Ticket');
            const regularTicket = ticketTypes.find(tt => tt.name === 'Regular Ticket');
            const vipTicket = ticketTypes.find(tt => tt.name === 'VIP Ticket');

            return ticketTypes.length === 3 &&
                   freeTicket?.price === 0 &&
                   regularTicket?.price === price1 &&
                   vipTicket?.price === price2;
          } catch (error) {
            console.error('Unexpected error creating mixed ticket types:', error);
            return false;
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should reject negative prices', async () => {
    await fc.assert(
      fc.asyncProperty(
        validOrganizerIdGen(),
        fc.integer({ min: -100000, max: -1 }),
        async (organizerId, negativePrice) => {
          const event = await createValidEvent(organizerId);

          // Try to create a ticket type with negative price
          const invalidTicketType = fc.sample(ticketTypeWithPriceGen(negativePrice), 1)[0];

          try {
            await TicketService.addTicketTypes(
              event._id.toString(),
              organizerId,
              [invalidTicketType]
            );
            return false; // Should have failed
          } catch (error: any) {
            // Should reject negative prices through validation
            return error.message.includes('price') || 
                   error.message.includes('negative') ||
                   error.message.includes('validation') ||
                   error.name === 'ValidationError';
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should preserve price precision for decimal values', async () => {
    await fc.assert(
      fc.asyncProperty(
        validOrganizerIdGen(),
        fc.float({ min: 0.01, max: 999.99, noNaN: true }),
        async (organizerId, decimalPrice) => {
          const event = await createValidEvent(organizerId);

          // Create a ticket type with decimal price
          const decimalTicketType = fc.sample(ticketTypeWithPriceGen(Math.round(decimalPrice * 100) / 100), 1)[0];

          try {
            const updatedEvent = await TicketService.addTicketTypes(
              event._id.toString(),
              organizerId,
              [decimalTicketType]
            );

            // Verify the price precision is preserved
            const expectedPrice = Math.round(decimalPrice * 100) / 100;
            return updatedEvent.ticketTypes.length === 1 &&
                   Math.abs(updatedEvent.ticketTypes[0].price - expectedPrice) < 0.01;
          } catch (error) {
            console.error('Unexpected error with decimal price:', error);
            return false;
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle different currencies correctly', async () => {
    await fc.assert(
      fc.asyncProperty(
        validOrganizerIdGen(),
        fc.integer({ min: 1, max: 10000 }),
        fc.constantFrom('UGX', 'USD', 'EUR'),
        async (organizerId, price, currency) => {
          const event = await createValidEvent(organizerId);

          // Create a ticket type with specific currency
          const ticketType = fc.sample(ticketTypeWithPriceGen(price), 1)[0];
          ticketType.currency = currency;

          try {
            const updatedEvent = await TicketService.addTicketTypes(
              event._id.toString(),
              organizerId,
              [ticketType]
            );

            // Verify the currency is preserved
            return updatedEvent.ticketTypes.length === 1 &&
                   updatedEvent.ticketTypes[0].price === price &&
                   updatedEvent.ticketTypes[0].currency === currency;
          } catch (error) {
            console.error('Unexpected error with currency:', error);
            return false;
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});