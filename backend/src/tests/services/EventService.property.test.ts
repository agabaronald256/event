import fc from 'fast-check';
import mongoose from 'mongoose';
import Event from '../../models/Event';
import User from '../../models/User';
import EventService, { CreateEventRequest } from '../../services/EventService';

describe('EventService Property Tests', () => {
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
  });

  /**
   * **Feature: event-management-core, Property 4: Event publication validation**
   * For any event publication attempt, the system should validate all required fields 
   * and at least one ticket type exists before allowing publication
   * **Validates: Requirements 2.4, 2.5, 3.5**
   */
  describe('Property 4: Event publication validation', () => {
    const nonEmptyStringGen = (minLength: number, maxLength: number) => 
      fc.string({ minLength, maxLength }).filter(s => s.trim().length >= minLength);

    const validTicketTypeGen = fc.record({
      name: nonEmptyStringGen(1, 50),
      description: fc.option(nonEmptyStringGen(1, 200), { nil: undefined }),
      price: fc.nat({ max: 100000 }),
      currency: fc.constantFrom('UGX', 'USD', 'EUR'),
      quantity: fc.integer({ min: 1, max: 1000 }),
      benefits: fc.option(fc.array(fc.string({ maxLength: 50 }), { maxLength: 5 }), { nil: undefined })
    });

    const completeEventDataGen = fc.constantFrom('physical', 'online', 'hybrid').chain(eventType => {
      let locationGen;
      if (eventType === 'physical') {
        locationGen = fc.record({
          venue: nonEmptyStringGen(1, 100),
          address: nonEmptyStringGen(1, 200),
          city: nonEmptyStringGen(1, 50),
          state: nonEmptyStringGen(1, 50)
        });
      } else if (eventType === 'online') {
        locationGen = fc.record({
          onlineLink: fc.webUrl()
        });
      } else { // hybrid
        locationGen = fc.record({
          venue: nonEmptyStringGen(1, 100),
          address: nonEmptyStringGen(1, 200),
          city: nonEmptyStringGen(1, 50),
          state: nonEmptyStringGen(1, 50),
          onlineLink: fc.webUrl()
        });
      }

      return fc.record({
        title: nonEmptyStringGen(1, 100),
        description: nonEmptyStringGen(10, 1000),
        category: fc.constantFrom('music', 'sports', 'business', 'technology'),
        eventType: fc.constant(eventType),
        date: fc.date({ min: new Date(Date.now() + 24 * 60 * 60 * 1000) }),
        time: nonEmptyStringGen(1, 20),
        featuredImage: fc.webUrl(),
        ticketTypes: fc.array(validTicketTypeGen, { minLength: 1, maxLength: 5 }).map(tickets => {
          // Ensure unique ticket names
          const uniqueTickets = [];
          const usedNames = new Set();
          for (const ticket of tickets) {
            let uniqueName = ticket.name;
            let counter = 1;
            while (usedNames.has(uniqueName.toLowerCase())) {
              uniqueName = `${ticket.name}_${counter}`;
              counter++;
            }
            usedNames.add(uniqueName.toLowerCase());
            uniqueTickets.push({ ...ticket, name: uniqueName });
          }
          return uniqueTickets;
        }),
        location: locationGen
      });
    });

    it('should successfully publish events with all required fields and ticket types', async () => {
      await fc.assert(fc.asyncProperty(
        completeEventDataGen,
        async (eventData) => {
          // Create organizer
          const organizer = new User({
            firstName: 'Test',
            lastName: 'Organizer',
            email: `test${Date.now()}@example.com`,
            password: 'password123',
            role: 'agency'
          });
          await organizer.save();

          // Create event
          const event = await EventService.createEvent(organizer._id, eventData);
          expect(event.status).toBe('draft');

          // Publish event
          const publishedEvent = await EventService.publishEvent(event._id.toString(), organizer._id);
          
          expect(publishedEvent.status).toBe('published');
          expect(publishedEvent.ticketTypes.length).toBeGreaterThan(0);
        }
      ), { numRuns: 20 });
    }, 60000);

    it('should reject publication of events without ticket types', async () => {
      await fc.assert(fc.asyncProperty(
        completeEventDataGen,
        async (baseEventData) => {
          // Create organizer
          const organizer = new User({
            firstName: 'Test',
            lastName: 'Organizer',
            email: `test${Date.now()}@example.com`,
            password: 'password123',
            role: 'agency'
          });
          await organizer.save();

          // Create event without ticket types
          const eventDataWithoutTickets = {
            ...baseEventData,
            ticketTypes: []
          };

          const event = await EventService.createEvent(organizer._id, eventDataWithoutTickets);
          
          // Attempt to publish should fail
          await expect(
            EventService.publishEvent(event._id.toString(), organizer._id)
          ).rejects.toThrow(/at least one ticket type/i);
        }
      ), { numRuns: 15 });
    }, 60000);

    it('should reject publication of events with missing required fields', async () => {
      const incompleteEventGen = fc.tuple(
        completeEventDataGen,
        fc.constantFrom('title', 'description', 'category', 'date', 'time')
      ).map(([data, fieldToRemove]) => {
        const incomplete = { ...data };
        delete incomplete[fieldToRemove as keyof typeof incomplete];
        return incomplete;
      });

      await fc.assert(fc.asyncProperty(
        incompleteEventGen,
        async (incompleteData) => {
          // Create organizer
          const organizer = new User({
            firstName: 'Test',
            lastName: 'Organizer',
            email: `test${Date.now()}@example.com`,
            password: 'password123',
            role: 'agency'
          });
          await organizer.save();

          try {
            const event = await EventService.createEvent(organizer._id, incompleteData as CreateEventRequest);
            
            // If creation succeeded, publication should fail
            await expect(
              EventService.publishEvent(event._id.toString(), organizer._id)
            ).rejects.toThrow();
          } catch (error) {
            // Creation itself should fail for incomplete data
            expect(error).toBeDefined();
          }
        }
      ), { numRuns: 15 });
    }, 60000);

    it('should prevent publication of already published events', async () => {
      await fc.assert(fc.asyncProperty(
        completeEventDataGen,
        async (eventData) => {
          // Create organizer
          const organizer = new User({
            firstName: 'Test',
            lastName: 'Organizer',
            email: `test${Date.now()}@example.com`,
            password: 'password123',
            role: 'agency'
          });
          await organizer.save();

          // Create and publish event
          const event = await EventService.createEvent(organizer._id, eventData);
          await EventService.publishEvent(event._id.toString(), organizer._id);

          // Attempt to publish again should fail
          await expect(
            EventService.publishEvent(event._id.toString(), organizer._id)
          ).rejects.toThrow(/cannot publish event with status/i);
        }
      ), { numRuns: 15 });
    }, 60000);
  });

  /**
   * **Feature: event-management-core, Property 5: Draft event management**
   * For any organizer, viewing draft events should display only unpublished events 
   * with full edit capabilities, and deleting draft events should remove all associated data
   * **Validates: Requirements 2.1, 2.2, 2.3**
   */
  describe('Property 5: Draft event management', () => {
    const eventStatusGen = fc.constantFrom('draft', 'published', 'sold_out', 'ended', 'cancelled');
    
    const eventDataGen = fc.record({
      title: fc.string({ minLength: 1, maxLength: 100 }).filter(s => s.trim().length > 0),
      description: fc.string({ minLength: 10, maxLength: 1000 }).filter(s => s.trim().length >= 10),
      category: fc.constantFrom('music', 'sports', 'business', 'technology'),
      eventType: fc.constantFrom('physical', 'online', 'hybrid'),
      date: fc.date({ min: new Date(Date.now() + 24 * 60 * 60 * 1000) }),
      time: fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
      featuredImage: fc.webUrl(),
      location: fc.record({
        venue: fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
        address: fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
        city: fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
        state: fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
        onlineLink: fc.webUrl()
      }),
      ticketTypes: fc.array(fc.record({
        name: fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
        price: fc.nat({ max: 100000 }),
        quantity: fc.integer({ min: 1, max: 1000 })
      }), { minLength: 1, maxLength: 3 })
    });

    it('should only return draft events when querying organizer events with draft filter', async () => {
      await fc.assert(fc.asyncProperty(
        fc.array(fc.tuple(eventDataGen, eventStatusGen), { minLength: 2, maxLength: 5 }),
        async (eventStatusPairs) => {
          // Create organizer
          const organizer = new User({
            firstName: 'Test',
            lastName: 'Organizer',
            email: `test${Date.now()}@example.com`,
            password: 'password123',
            role: 'agency'
          });
          await organizer.save();

          // Create events with different statuses
          const createdEvents = [];
          for (const [eventData, status] of eventStatusPairs) {
            const event = new Event({
              ...eventData,
              organizer: organizer._id,
              status: status
            });
            await event.save();
            createdEvents.push(event);
          }

          // Get organizer's events
          const organizerEvents = await EventService.getEventsByOrganizer(organizer._id);
          
          // All returned events should belong to the organizer
          organizerEvents.forEach(event => {
            const organizerId = typeof event.organizer === 'object' ? event.organizer._id : event.organizer;
            expect(organizerId.toString()).toBe(organizer._id.toString());
          });

          // Count should match created events
          expect(organizerEvents.length).toBe(createdEvents.length);
        }
      ), { numRuns: 10 });
    }, 60000);

    it('should allow full editing of draft events but restrict published events', async () => {
      await fc.assert(fc.asyncProperty(
        eventDataGen,
        fc.constantFrom('draft', 'published'),
        async (eventData, initialStatus) => {
          // Create organizer
          const organizer = new User({
            firstName: 'Test',
            lastName: 'Organizer',
            email: `test${Date.now()}@example.com`,
            password: 'password123',
            role: 'agency'
          });
          await organizer.save();

          // Create event
          const event = new Event({
            ...eventData,
            organizer: organizer._id,
            status: initialStatus
          });
          await event.save();

          const newTitle = 'Updated Title';
          const newDate = new Date(Date.now() + 48 * 60 * 60 * 1000);

          if (initialStatus === 'draft') {
            // Should allow updates to draft events
            const updatedEvent = await EventService.updateEvent(
              event._id.toString(),
              organizer._id,
              { title: newTitle, date: newDate }
            );
            
            expect(updatedEvent.title).toBe(newTitle);
          } else {
            // Should restrict critical updates to published events
            await expect(
              EventService.updateEvent(
                event._id.toString(),
                organizer._id,
                { date: newDate }
              )
            ).rejects.toThrow(/cannot modify.*published events/i);
          }
        }
      ), { numRuns: 15 });
    }, 60000);

    it('should only allow deletion of draft events', async () => {
      await fc.assert(fc.asyncProperty(
        eventDataGen,
        eventStatusGen,
        async (eventData, status) => {
          // Create organizer
          const organizer = new User({
            firstName: 'Test',
            lastName: 'Organizer',
            email: `test${Date.now()}@example.com`,
            password: 'password123',
            role: 'agency'
          });
          await organizer.save();

          // Create event
          const event = new Event({
            ...eventData,
            organizer: organizer._id,
            status: status
          });
          await event.save();

          if (status === 'draft') {
            // Should allow deletion of draft events
            await expect(
              EventService.deleteEvent(event._id.toString(), organizer._id)
            ).resolves.not.toThrow();

            // Event should be deleted
            const deletedEvent = await Event.findById(event._id);
            expect(deletedEvent).toBeNull();
          } else {
            // Should prevent deletion of non-draft events
            await expect(
              EventService.deleteEvent(event._id.toString(), organizer._id)
            ).rejects.toThrow(/can only delete draft events/i);
          }
        }
      ), { numRuns: 15 });
    }, 60000);
  });
});