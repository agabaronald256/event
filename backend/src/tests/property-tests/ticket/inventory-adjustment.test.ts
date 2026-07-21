import fc from 'fast-check';
import mongoose from 'mongoose';
import Event from '../../../models/Event';
import TicketService from '../../../services/TicketService';

/**
 * **Feature: event-management-core, Property 10: Inventory adjustment**
 * 
 * For any ticket quantity increase by an organizer, the additional tickets 
 * should become available for purchase
 * 
 * **Validates: Requirements 4.5**
 */

describe('Property 10: Inventory adjustment', () => {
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
      status: 'draft'
    };

    const event = new Event(eventData);
    await event.save();
    return event;
  };

  it('should increase available quantity when ticket quantity is increased', async () => {
    await fc.assert(
      fc.asyncProperty(
        validOrganizerIdGen(),
        fc.integer({ min: 10, max: 100 }),
        fc.integer({ min: 1, max: 50 }),
        async (organizerId, initialQuantity, additionalQuantity) => {
          const event = await createValidEvent(organizerId);

          // Create a ticket type with initial quantity
          const ticketType = fc.sample(validTicketTypeGen(initialQuantity), 1)[0];
          
          const updatedEvent = await TicketService.addTicketTypes(
            event._id.toString(),
            organizerId,
            [ticketType]
          );

          const ticketTypeId = updatedEvent.ticketTypes[0]._id!.toString();
          const newQuantity = initialQuantity + additionalQuantity;

          try {
            // Update ticket quantity
            const finalEvent = await TicketService.updateTicketQuantity(
              event._id.toString(),
              ticketTypeId,
              organizerId,
              newQuantity
            );

            const updatedTicketType = finalEvent.ticketTypes[0];

            // Verify quantities are updated correctly
            return updatedTicketType.quantity === newQuantity &&
                   updatedTicketType.available === newQuantity &&
                   updatedTicketType.sold === 0;
          } catch (error) {
            console.error('Unexpected error updating ticket quantity:', error);
            return false;
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should maintain sold count when increasing quantity', async () => {
    await fc.assert(
      fc.asyncProperty(
        validOrganizerIdGen(),
        fc.integer({ min: 20, max: 100 }),
        fc.integer({ min: 1, max: 10 }),
        fc.integer({ min: 1, max: 50 }),
        async (organizerId, initialQuantity, soldCount, additionalQuantity) => {
          // Ensure we don't sell more than available
          const actualSoldCount = Math.min(soldCount, initialQuantity);
          
          const event = await createValidEvent(organizerId);

          // Create a ticket type with initial quantity
          const ticketType = fc.sample(validTicketTypeGen(initialQuantity), 1)[0];
          
          const updatedEvent = await TicketService.addTicketTypes(
            event._id.toString(),
            organizerId,
            [ticketType]
          );

          // Simulate some tickets being sold
          const ticketTypeToUpdate = updatedEvent.ticketTypes[0];
          ticketTypeToUpdate.sold = actualSoldCount;
          ticketTypeToUpdate.available = initialQuantity - actualSoldCount;
          await updatedEvent.save();

          const ticketTypeId = ticketTypeToUpdate._id!.toString();
          const newQuantity = initialQuantity + additionalQuantity;

          try {
            // Update ticket quantity
            const finalEvent = await TicketService.updateTicketQuantity(
              event._id.toString(),
              ticketTypeId,
              organizerId,
              newQuantity
            );

            const updatedTicketType = finalEvent.ticketTypes[0];

            // Verify sold count is maintained and available is increased
            return updatedTicketType.quantity === newQuantity &&
                   updatedTicketType.sold === actualSoldCount &&
                   updatedTicketType.available === (newQuantity - actualSoldCount);
          } catch (error) {
            console.error('Unexpected error updating ticket quantity with sold tickets:', error);
            return false;
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should prevent reducing quantity below sold tickets', async () => {
    await fc.assert(
      fc.asyncProperty(
        validOrganizerIdGen(),
        fc.integer({ min: 20, max: 100 }),
        fc.integer({ min: 5, max: 15 }),
        async (organizerId, initialQuantity, soldCount) => {
          // Ensure we don't sell more than available
          const actualSoldCount = Math.min(soldCount, initialQuantity);
          
          const event = await createValidEvent(organizerId);

          // Create a ticket type with initial quantity
          const ticketType = fc.sample(validTicketTypeGen(initialQuantity), 1)[0];
          
          const updatedEvent = await TicketService.addTicketTypes(
            event._id.toString(),
            organizerId,
            [ticketType]
          );

          // Simulate some tickets being sold
          const ticketTypeToUpdate = updatedEvent.ticketTypes[0];
          ticketTypeToUpdate.sold = actualSoldCount;
          ticketTypeToUpdate.available = initialQuantity - actualSoldCount;
          await updatedEvent.save();

          const ticketTypeId = ticketTypeToUpdate._id!.toString();
          const newQuantity = actualSoldCount - 1; // Try to set below sold count

          try {
            await TicketService.updateTicketQuantity(
              event._id.toString(),
              ticketTypeId,
              organizerId,
              newQuantity
            );
            return false; // Should have failed
          } catch (error: any) {
            // Should reject reducing quantity below sold tickets
            return error.message.includes('Cannot reduce quantity below') || 
                   error.message.includes('sold') ||
                   error.message.includes('already sold');
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should allow setting quantity equal to sold tickets', async () => {
    await fc.assert(
      fc.asyncProperty(
        validOrganizerIdGen(),
        fc.integer({ min: 20, max: 100 }),
        fc.integer({ min: 5, max: 15 }),
        async (organizerId, initialQuantity, soldCount) => {
          // Ensure we don't sell more than available
          const actualSoldCount = Math.min(soldCount, initialQuantity);
          
          const event = await createValidEvent(organizerId);

          // Create a ticket type with initial quantity
          const ticketType = fc.sample(validTicketTypeGen(initialQuantity), 1)[0];
          
          const updatedEvent = await TicketService.addTicketTypes(
            event._id.toString(),
            organizerId,
            [ticketType]
          );

          // Simulate some tickets being sold
          const ticketTypeToUpdate = updatedEvent.ticketTypes[0];
          ticketTypeToUpdate.sold = actualSoldCount;
          ticketTypeToUpdate.available = initialQuantity - actualSoldCount;
          await updatedEvent.save();

          const ticketTypeId = ticketTypeToUpdate._id!.toString();
          const newQuantity = actualSoldCount; // Set equal to sold count

          try {
            const finalEvent = await TicketService.updateTicketQuantity(
              event._id.toString(),
              ticketTypeId,
              organizerId,
              newQuantity
            );

            const updatedTicketType = finalEvent.ticketTypes[0];

            // Should succeed and set available to 0
            return updatedTicketType.quantity === newQuantity &&
                   updatedTicketType.sold === actualSoldCount &&
                   updatedTicketType.available === 0;
          } catch (error) {
            console.error('Unexpected error setting quantity equal to sold:', error);
            return false;
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should reject updates from non-organizers', async () => {
    await fc.assert(
      fc.asyncProperty(
        validOrganizerIdGen(),
        validOrganizerIdGen(),
        fc.integer({ min: 10, max: 100 }),
        fc.integer({ min: 1, max: 50 }),
        async (organizerId, otherUserId, initialQuantity, newQuantity) => {
          // Ensure organizer and other user are different
          if (organizerId.toString() === otherUserId.toString()) {
            return true; // Skip this test case
          }

          const event = await createValidEvent(organizerId);

          // Create a ticket type
          const ticketType = fc.sample(validTicketTypeGen(initialQuantity), 1)[0];
          
          const updatedEvent = await TicketService.addTicketTypes(
            event._id.toString(),
            organizerId,
            [ticketType]
          );

          const ticketTypeId = updatedEvent.ticketTypes[0]._id!.toString();

          try {
            // Try to update with different user ID
            await TicketService.updateTicketQuantity(
              event._id.toString(),
              ticketTypeId,
              otherUserId,
              newQuantity
            );
            return false; // Should have failed
          } catch (error: any) {
            // Should reject unauthorized updates
            return error.message.includes('Event not found') || 
                   error.message.includes('permission') ||
                   error.message.includes('not found');
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should reject updates for non-existent ticket types', async () => {
    await fc.assert(
      fc.asyncProperty(
        validOrganizerIdGen(),
        fc.integer({ min: 10, max: 100 }),
        fc.integer({ min: 1, max: 50 }),
        async (organizerId, initialQuantity, newQuantity) => {
          const event = await createValidEvent(organizerId);

          // Create a ticket type
          const ticketType = fc.sample(validTicketTypeGen(initialQuantity), 1)[0];
          
          await TicketService.addTicketTypes(
            event._id.toString(),
            organizerId,
            [ticketType]
          );

          // Use a non-existent ticket type ID
          const fakeTicketTypeId = new mongoose.Types.ObjectId().toString();

          try {
            await TicketService.updateTicketQuantity(
              event._id.toString(),
              fakeTicketTypeId,
              organizerId,
              newQuantity
            );
            return false; // Should have failed
          } catch (error: any) {
            // Should reject updates for non-existent ticket types
            return error.message.includes('Ticket type not found') || 
                   error.message.includes('not found');
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle zero quantity updates correctly', async () => {
    await fc.assert(
      fc.asyncProperty(
        validOrganizerIdGen(),
        fc.integer({ min: 10, max: 100 }),
        async (organizerId, initialQuantity) => {
          const event = await createValidEvent(organizerId);

          // Create a ticket type with initial quantity
          const ticketType = fc.sample(validTicketTypeGen(initialQuantity), 1)[0];
          
          const updatedEvent = await TicketService.addTicketTypes(
            event._id.toString(),
            organizerId,
            [ticketType]
          );

          const ticketTypeId = updatedEvent.ticketTypes[0]._id!.toString();

          try {
            // Update to zero quantity
            const finalEvent = await TicketService.updateTicketQuantity(
              event._id.toString(),
              ticketTypeId,
              organizerId,
              0
            );

            const updatedTicketType = finalEvent.ticketTypes[0];

            // Should succeed and set both quantity and available to 0
            return updatedTicketType.quantity === 0 &&
                   updatedTicketType.available === 0 &&
                   updatedTicketType.sold === 0;
          } catch (error) {
            console.error('Unexpected error setting quantity to zero:', error);
            return false;
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});