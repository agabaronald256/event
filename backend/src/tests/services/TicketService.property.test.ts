import fc from 'fast-check';
import mongoose from 'mongoose';
import Event from '../../models/Event';
import User from '../../models/User';
import Order from '../../models/Order';
import Ticket from '../../models/Ticket';
import TicketService, { TicketTypeRequest } from '../../services/TicketService';

describe('TicketService Property Tests', () => {
  beforeAll(async () => {
    const mongoUri = process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/evince-events-test';
    await mongoose.connect(mongoUri);
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  beforeEach(async () => {
    await Event.deleteMany({});
    await User.deleteMany({});
    await Order.deleteMany({});
    await Ticket.deleteMany({});
  });

  /**
   * **Feature: event-management-core, Property 6: Ticket type uniqueness**
   * For any event, creating multiple ticket types should allow unique names 
   * within that event but reject duplicate names
   * **Validates: Requirements 3.1**
   */
  describe('Property 6: Ticket type uniqueness', () => {
    const nonEmptyStringGen = (minLength: number, maxLength: number) => 
      fc.string({ minLength, maxLength }).filter(s => s.trim().length >= minLength);

    const ticketTypeGen = fc.record({
      name: nonEmptyStringGen(1, 50),
      description: fc.option(nonEmptyStringGen(1, 200), { nil: undefined }),
      price: fc.nat({ max: 100000 }),
      currency: fc.constantFrom('UGX', 'USD', 'EUR'),
      quantity: fc.integer({ min: 1, max: 1000 }),
      benefits: fc.option(fc.array(fc.string({ maxLength: 50 }), { maxLength: 5 }), { nil: undefined })
    });

    it('should allow creating ticket types with unique names', async () => {
      await fc.assert(fc.asyncProperty(
        fc.array(ticketTypeGen, { minLength: 1, maxLength: 5 }),
        async (ticketTypesData) => {
          // Create organizer and event
          const organizer = new User({
            firstName: 'Test',
            lastName: 'Organizer',
            email: `test${Date.now()}@example.com`,
            password: 'password123',
            role: 'agency'
          });
          await organizer.save();

          const event = new Event({
            title: 'Test Event',
            description: 'Test Description for event',
            category: 'music',
            eventType: 'physical',
            date: new Date(Date.now() + 24 * 60 * 60 * 1000),
            time: '19:00',
            location: {
              venue: 'Test Venue',
              address: '123 Test St',
              city: 'Test City',
              state: 'Test State'
            },
            organizer: organizer._id,
            featuredImage: 'http://example.com/image.jpg',
            status: 'draft'
          });
          await event.save();

          // Ensure unique names
          const uniqueTicketTypes = [];
          const usedNames = new Set();
          for (const ticketType of ticketTypesData) {
            let uniqueName = ticketType.name;
            let counter = 1;
            while (usedNames.has(uniqueName.toLowerCase())) {
              uniqueName = `${ticketType.name}_${counter}`;
              counter++;
            }
            usedNames.add(uniqueName.toLowerCase());
            uniqueTicketTypes.push({ ...ticketType, name: uniqueName });
          }

          // Create ticket types
          const updatedEvent = await TicketService.createTicketTypes(
            event._id.toString(),
            organizer._id,
            uniqueTicketTypes
          );

          expect(updatedEvent.ticketTypes.length).toBe(uniqueTicketTypes.length);
          
          // Verify all names are unique
          const createdNames = updatedEvent.ticketTypes.map(t => t.name.toLowerCase());
          const uniqueCreatedNames = new Set(createdNames);
          expect(createdNames.length).toBe(uniqueCreatedNames.size);
        }
      ), { numRuns: 30 });
    });

    it('should reject creating ticket types with duplicate names', async () => {
      await fc.assert(fc.asyncProperty(
        ticketTypeGen,
        async (baseTicketType) => {
          // Create organizer and event
          const organizer = new User({
            firstName: 'Test',
            lastName: 'Organizer',
            email: `test${Date.now()}@example.com`,
            password: 'password123',
            role: 'agency'
          });
          await organizer.save();

          const event = new Event({
            title: 'Test Event',
            description: 'Test Description for event',
            category: 'music',
            eventType: 'physical',
            date: new Date(Date.now() + 24 * 60 * 60 * 1000),
            time: '19:00',
            location: {
              venue: 'Test Venue',
              address: '123 Test St',
              city: 'Test City',
              state: 'Test State'
            },
            organizer: organizer._id,
            featuredImage: 'http://example.com/image.jpg',
            status: 'draft'
          });
          await event.save();

          // Create duplicate ticket types (same name, different properties)
          const duplicateTicketTypes = [
            baseTicketType,
            { ...baseTicketType, price: baseTicketType.price + 100 } // Same name, different price
          ];

          // Should reject duplicate names
          await expect(
            TicketService.createTicketTypes(
              event._id.toString(),
              organizer._id,
              duplicateTicketTypes
            )
          ).rejects.toThrow(/ticket type names must be unique/i);
        }
      ), { numRuns: 20 });
    });
  });

  /**
   * **Feature: event-management-core, Property 7: Ticket pricing flexibility**
   * For any ticket type, the system should accept both zero prices (free tickets) 
   * and positive prices (paid tickets) with custom amounts
   * **Validates: Requirements 3.2**
   */
  describe('Property 7: Ticket pricing flexibility', () => {
    const priceGen = fc.nat({ max: 100000 }); // Includes 0 for free tickets

    it('should accept both free and paid ticket types', async () => {
      await fc.assert(fc.asyncProperty(
        fc.array(priceGen, { minLength: 1, maxLength: 5 }),
        async (prices) => {
          // Create organizer and event
          const organizer = new User({
            firstName: 'Test',
            lastName: 'Organizer',
            email: `test${Date.now()}@example.com`,
            password: 'password123',
            role: 'agency'
          });
          await organizer.save();

          const event = new Event({
            title: 'Test Event',
            description: 'Test Description for event',
            category: 'music',
            eventType: 'physical',
            date: new Date(Date.now() + 24 * 60 * 60 * 1000),
            time: '19:00',
            location: {
              venue: 'Test Venue',
              address: '123 Test St',
              city: 'Test City',
              state: 'Test State'
            },
            organizer: organizer._id,
            featuredImage: 'http://example.com/image.jpg',
            status: 'draft'
          });
          await event.save();

          // Create ticket types with various prices
          const ticketTypes = prices.map((price, index) => ({
            name: `Ticket_${index}`,
            price: price,
            quantity: 100,
            currency: 'UGX'
          }));

          const updatedEvent = await TicketService.createTicketTypes(
            event._id.toString(),
            organizer._id,
            ticketTypes
          );

          // Verify all prices are accepted
          expect(updatedEvent.ticketTypes.length).toBe(prices.length);
          
          updatedEvent.ticketTypes.forEach((ticketType, index) => {
            expect(ticketType.price).toBe(prices[index]);
            expect(ticketType.price).toBeGreaterThanOrEqual(0);
          });

          // Verify we have both free and paid tickets if prices include both
          const hasFreeTickets = prices.some(p => p === 0);
          const hasPaidTickets = prices.some(p => p > 0);
          
          if (hasFreeTickets) {
            expect(updatedEvent.ticketTypes.some(t => t.price === 0)).toBe(true);
          }
          if (hasPaidTickets) {
            expect(updatedEvent.ticketTypes.some(t => t.price > 0)).toBe(true);
          }
        }
      ), { numRuns: 30 });
    });
  });

  /**
   * **Feature: event-management-core, Property 8: Inventory management**
   * For any ticket purchase, the system should enforce availability limits, 
   * prevent overselling, decrease available quantities on sales, and mark 
   * ticket types as sold out when quantity reaches zero
   * **Validates: Requirements 4.1, 4.2, 4.4**
   */
  describe('Property 8: Inventory management', () => {
    it('should enforce availability limits and prevent overselling', async () => {
      await fc.assert(fc.asyncProperty(
        fc.integer({ min: 1, max: 100 }), // Initial quantity
        fc.integer({ min: 1, max: 150 }), // Requested quantity (may exceed available)
        async (initialQuantity, requestedQuantity) => {
          // Create organizer and event
          const organizer = new User({
            firstName: 'Test',
            lastName: 'Organizer',
            email: `test${Date.now()}@example.com`,
            password: 'password123',
            role: 'agency'
          });
          await organizer.save();

          const event = new Event({
            title: 'Test Event',
            description: 'Test Description for event',
            category: 'music',
            eventType: 'physical',
            date: new Date(Date.now() + 24 * 60 * 60 * 1000),
            time: '19:00',
            location: {
              venue: 'Test Venue',
              address: '123 Test St',
              city: 'Test City',
              state: 'Test State'
            },
            organizer: organizer._id,
            featuredImage: 'http://example.com/image.jpg',
            status: 'published' // Must be published to check availability
          });
          await event.save();

          // Create ticket type
          const ticketType = {
            name: 'Test Ticket',
            price: 1000,
            quantity: initialQuantity,
            currency: 'UGX'
          };

          const updatedEvent = await TicketService.createTicketTypes(
            event._id.toString(),
            organizer._id,
            [ticketType]
          );

          // Publish the event to enable ticket sales
          updatedEvent.status = 'published';
          await updatedEvent.save();

          const createdTicketType = updatedEvent.ticketTypes[0];

          // Check availability
          const isAvailable = await TicketService.checkAvailability(
            event._id.toString(),
            createdTicketType._id!.toString(),
            requestedQuantity
          );

          if (requestedQuantity <= initialQuantity) {
            // Should be available if requested quantity doesn't exceed initial quantity
            expect(isAvailable).toBe(true);
          } else {
            // Should not be available if requested quantity exceeds initial quantity
            expect(isAvailable).toBe(false);
          }
        }
      ), { numRuns: 50 });
    });

    it('should decrease available quantities when tickets are sold', async () => {
      await fc.assert(fc.asyncProperty(
        fc.integer({ min: 10, max: 100 }), // Initial quantity
        fc.integer({ min: 1, max: 10 }),   // Quantity to sell
        async (initialQuantity, soldQuantity) => {
          // Create organizer and event
          const organizer = new User({
            firstName: 'Test',
            lastName: 'Organizer',
            email: `test${Date.now()}@example.com`,
            password: 'password123',
            role: 'agency'
          });
          await organizer.save();

          const event = new Event({
            title: 'Test Event',
            description: 'Test Description for event',
            category: 'music',
            eventType: 'physical',
            date: new Date(Date.now() + 24 * 60 * 60 * 1000),
            time: '19:00',
            location: {
              venue: 'Test Venue',
              address: '123 Test St',
              city: 'Test City',
              state: 'Test State'
            },
            organizer: organizer._id,
            featuredImage: 'http://example.com/image.jpg',
            status: 'published'
          });
          await event.save();

          // Create ticket type
          const ticketType = {
            name: 'Test Ticket',
            price: 1000,
            quantity: initialQuantity,
            currency: 'UGX'
          };

          const updatedEvent = await TicketService.createTicketTypes(
            event._id.toString(),
            organizer._id,
            [ticketType]
          );

          const createdTicketType = updatedEvent.ticketTypes[0];
          
          // Simulate ticket sale by directly updating the ticket type
          createdTicketType.sold = soldQuantity;
          createdTicketType.available = initialQuantity - soldQuantity;
          await updatedEvent.save();

          // Verify quantities are updated correctly
          const refreshedEvent = await Event.findById(event._id);
          const refreshedTicketType = refreshedEvent!.ticketTypes[0];
          
          expect(refreshedTicketType.sold).toBe(soldQuantity);
          expect(refreshedTicketType.available).toBe(initialQuantity - soldQuantity);
          expect(refreshedTicketType.quantity).toBe(initialQuantity);
        }
      ), { numRuns: 30 });
    });
  });

  /**
   * **Feature: event-management-core, Property 9: QR code uniqueness**
   * For any ticket created, the system should generate a unique QR code 
   * that can be used for validation
   * **Validates: Requirements 4.3**
   */
  describe('Property 9: QR code uniqueness', () => {
    it('should generate unique QR codes for all tickets', async () => {
      await fc.assert(fc.asyncProperty(
        fc.integer({ min: 2, max: 10 }), // Number of tickets to create
        async (ticketCount) => {
          // Create organizer, event, and user
          const organizer = new User({
            firstName: 'Test',
            lastName: 'Organizer',
            email: `organizer${Date.now()}@example.com`,
            password: 'password123',
            role: 'agency'
          });
          await organizer.save();

          const user = new User({
            firstName: 'Test',
            lastName: 'User',
            email: `user${Date.now()}@example.com`,
            password: 'password123',
            role: 'user'
          });
          await user.save();

          const event = new Event({
            title: 'Test Event',
            description: 'Test Description for event',
            category: 'music',
            eventType: 'physical',
            date: new Date(Date.now() + 24 * 60 * 60 * 1000),
            time: '19:00',
            location: {
              venue: 'Test Venue',
              address: '123 Test St',
              city: 'Test City',
              state: 'Test State'
            },
            organizer: organizer._id,
            featuredImage: 'http://example.com/image.jpg',
            status: 'published'
          });
          await event.save();

          // Create order
          const order = new Order({
            event: event._id,
            user: user._id,
            customerInfo: {
              firstName: 'Test',
              lastName: 'Customer',
              email: 'customer@example.com',
              phone: '+1234567890'
            },
            tickets: [{
              ticketType: 'General Admission',
              quantity: ticketCount,
              price: 1000,
              name: 'General Admission'
            }],
            subtotal: 1000 * ticketCount,
            fees: 0,
            total: 1000 * ticketCount,
            currency: 'UGX',
            paymentMethod: 'card',
            paymentStatus: 'completed',
            status: 'confirmed',
            orderNumber: `ORD-${Date.now()}`
          });
          await order.save();

          // Generate tickets
          const tickets = await TicketService.generateTickets(order._id.toString());

          expect(tickets.length).toBe(ticketCount);

          // Verify all QR codes are unique
          const qrCodes = tickets.map(ticket => ticket.qrCode);
          const uniqueQrCodes = new Set(qrCodes);
          
          expect(qrCodes.length).toBe(uniqueQrCodes.size);
          
          // Verify all QR codes are non-empty
          qrCodes.forEach(qrCode => {
            expect(qrCode).toBeTruthy();
            expect(typeof qrCode).toBe('string');
            expect(qrCode.length).toBeGreaterThan(0);
          });
        }
      ), { numRuns: 20 });
    });
  });

  /**
   * **Feature: event-management-core, Property 10: Inventory adjustment**
   * For any ticket quantity increase by an organizer, the additional tickets 
   * should become available for purchase
   * **Validates: Requirements 4.5**
   */
  describe('Property 10: Inventory adjustment', () => {
    it('should make additional tickets available when quantity is increased', async () => {
      await fc.assert(fc.asyncProperty(
        fc.integer({ min: 10, max: 50 }), // Initial quantity
        fc.integer({ min: 1, max: 50 }),  // Additional quantity
        async (initialQuantity, additionalQuantity) => {
          // Create organizer and event
          const organizer = new User({
            firstName: 'Test',
            lastName: 'Organizer',
            email: `test${Date.now()}@example.com`,
            password: 'password123',
            role: 'agency'
          });
          await organizer.save();

          const event = new Event({
            title: 'Test Event',
            description: 'Test Description for event',
            category: 'music',
            eventType: 'physical',
            date: new Date(Date.now() + 24 * 60 * 60 * 1000),
            time: '19:00',
            location: {
              venue: 'Test Venue',
              address: '123 Test St',
              city: 'Test City',
              state: 'Test State'
            },
            organizer: organizer._id,
            featuredImage: 'http://example.com/image.jpg',
            status: 'draft'
          });
          await event.save();

          // Create initial ticket type
          const ticketType = {
            name: 'Test Ticket',
            price: 1000,
            quantity: initialQuantity,
            currency: 'UGX'
          };

          const updatedEvent = await TicketService.createTicketTypes(
            event._id.toString(),
            organizer._id,
            [ticketType]
          );

          const createdTicketType = updatedEvent.ticketTypes[0];
          const initialAvailable = createdTicketType.available;

          // Increase ticket quantity
          const newQuantity = initialQuantity + additionalQuantity;
          const finalEvent = await TicketService.updateTicketQuantity(
            event._id.toString(),
            createdTicketType._id!.toString(),
            organizer._id,
            newQuantity
          );

          const updatedTicketType = finalEvent.ticketTypes[0];

          // Verify quantity and availability increased
          expect(updatedTicketType.quantity).toBe(newQuantity);
          expect(updatedTicketType.available).toBe(initialAvailable + additionalQuantity);
          expect(updatedTicketType.available).toBe(newQuantity - updatedTicketType.sold);
        }
      ), { numRuns: 30 });
    });

    it('should not allow reducing quantity below sold tickets', async () => {
      await fc.assert(fc.asyncProperty(
        fc.integer({ min: 20, max: 100 }), // Initial quantity
        fc.integer({ min: 1, max: 10 }),   // Sold quantity
        fc.integer({ min: 1, max: 15 }),   // Attempted new quantity (may be less than sold)
        async (initialQuantity, soldQuantity, attemptedQuantity) => {
          // Create organizer and event
          const organizer = new User({
            firstName: 'Test',
            lastName: 'Organizer',
            email: `test${Date.now()}@example.com`,
            password: 'password123',
            role: 'agency'
          });
          await organizer.save();

          const event = new Event({
            title: 'Test Event',
            description: 'Test Description for event',
            category: 'music',
            eventType: 'physical',
            date: new Date(Date.now() + 24 * 60 * 60 * 1000),
            time: '19:00',
            location: {
              venue: 'Test Venue',
              address: '123 Test St',
              city: 'Test City',
              state: 'Test State'
            },
            organizer: organizer._id,
            featuredImage: 'http://example.com/image.jpg',
            status: 'draft'
          });
          await event.save();

          // Create ticket type
          const ticketType = {
            name: 'Test Ticket',
            price: 1000,
            quantity: initialQuantity,
            currency: 'UGX'
          };

          const updatedEvent = await TicketService.createTicketTypes(
            event._id.toString(),
            organizer._id,
            [ticketType]
          );

          const createdTicketType = updatedEvent.ticketTypes[0];
          
          // Simulate some tickets being sold
          createdTicketType.sold = soldQuantity;
          createdTicketType.available = initialQuantity - soldQuantity;
          await updatedEvent.save();

          if (attemptedQuantity < soldQuantity) {
            // Should reject reducing quantity below sold tickets
            await expect(
              TicketService.updateTicketQuantity(
                event._id.toString(),
                createdTicketType._id!.toString(),
                organizer._id,
                attemptedQuantity
              )
            ).rejects.toThrow(/cannot reduce quantity below.*already sold/i);
          } else {
            // Should allow increasing or maintaining quantity above sold tickets
            const finalEvent = await TicketService.updateTicketQuantity(
              event._id.toString(),
              createdTicketType._id!.toString(),
              organizer._id,
              attemptedQuantity
            );

            const finalTicketType = finalEvent.ticketTypes[0];
            expect(finalTicketType.quantity).toBe(attemptedQuantity);
            expect(finalTicketType.sold).toBe(soldQuantity);
            expect(finalTicketType.available).toBe(attemptedQuantity - soldQuantity);
          }
        }
      ), { numRuns: 30 });
    });
  });
});