import fc from 'fast-check';
import mongoose from 'mongoose';
import Event, { IEvent } from '../../models/Event';

describe('Event Model Property Tests', () => {
  beforeAll(async () => {
    // Connect to test database
    const mongoUri = process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/evince-events-test';
    await mongoose.connect(mongoUri);
  });

  afterAll(async () => {
    // Clean up and disconnect
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  beforeEach(async () => {
    // Clear events collection before each test
    await Event.deleteMany({});
  });

  /**
   * **Feature: event-management-core, Property 1: Event creation validation**
   * For any event creation request, the system should reject requests missing required fields 
   * (title, description, category, date, time) and accept only valid event types 
   * (physical, online, hybrid) and visibility options (public, private)
   * **Validates: Requirements 1.1, 1.2, 1.5**
   */
  describe('Property 1: Event creation validation', () => {
    const validEventTypeGen = fc.constantFrom('physical', 'online', 'hybrid');
    const validVisibilityGen = fc.constantFrom('public', 'private');
    const validCategoryGen = fc.constantFrom('music', 'sports', 'business', 'technology', 'arts', 'food', 'health', 'education', 'other');
    
    const nonEmptyStringGen = (minLength: number, maxLength: number) => 
      fc.string({ minLength, maxLength }).filter(s => s.trim().length >= minLength);
    
    const physicalEventGen = fc.record({
      title: nonEmptyStringGen(1, 100),
      description: nonEmptyStringGen(10, 1000),
      category: validCategoryGen,
      eventType: fc.constant('physical' as const),
      date: fc.date({ min: new Date(Date.now() + 24 * 60 * 60 * 1000) }),
      time: nonEmptyStringGen(1, 20),
      visibility: validVisibilityGen,
      organizer: fc.constant(new mongoose.Types.ObjectId()),
      featuredImage: fc.webUrl(),
      location: fc.record({
        venue: nonEmptyStringGen(1, 100),
        address: nonEmptyStringGen(1, 200),
        city: nonEmptyStringGen(1, 50),
        state: nonEmptyStringGen(1, 50)
      })
    });

    const onlineEventGen = fc.record({
      title: nonEmptyStringGen(1, 100),
      description: nonEmptyStringGen(10, 1000),
      category: validCategoryGen,
      eventType: fc.constant('online' as const),
      date: fc.date({ min: new Date(Date.now() + 24 * 60 * 60 * 1000) }),
      time: nonEmptyStringGen(1, 20),
      visibility: validVisibilityGen,
      organizer: fc.constant(new mongoose.Types.ObjectId()),
      featuredImage: fc.webUrl(),
      location: fc.record({
        onlineLink: fc.webUrl()
      })
    });

    const hybridEventGen = fc.record({
      title: nonEmptyStringGen(1, 100),
      description: nonEmptyStringGen(10, 1000),
      category: validCategoryGen,
      eventType: fc.constant('hybrid' as const),
      date: fc.date({ min: new Date(Date.now() + 24 * 60 * 60 * 1000) }),
      time: nonEmptyStringGen(1, 20),
      visibility: validVisibilityGen,
      organizer: fc.constant(new mongoose.Types.ObjectId()),
      featuredImage: fc.webUrl(),
      location: fc.record({
        venue: nonEmptyStringGen(1, 100),
        address: nonEmptyStringGen(1, 200),
        city: nonEmptyStringGen(1, 50),
        state: nonEmptyStringGen(1, 50),
        onlineLink: fc.webUrl()
      })
    });

    const validEventDataGen = fc.oneof(physicalEventGen, onlineEventGen, hybridEventGen);

    it('should accept valid event data with all required fields', async () => {
      await fc.assert(fc.asyncProperty(
        validEventDataGen,
        async (eventData) => {
          const event = new Event(eventData);
          const savedEvent = await event.save();
          
          expect(savedEvent._id).toBeDefined();
          expect(savedEvent.title).toBe(eventData.title.trim());
          expect(savedEvent.eventType).toBe(eventData.eventType);
          expect(savedEvent.visibility).toBe(eventData.visibility);
        }
      ), { numRuns: 100 });
    });

    it('should reject events with missing required fields', async () => {
      const incompleteEventGen = fc.record({
        title: fc.option(fc.string({ minLength: 1, maxLength: 100 }), { nil: undefined }),
        description: fc.option(fc.string({ minLength: 10, maxLength: 1000 }), { nil: undefined }),
        category: fc.option(validCategoryGen, { nil: undefined }),
        eventType: fc.option(validEventTypeGen, { nil: undefined }),
        date: fc.option(fc.date({ min: new Date(Date.now() + 24 * 60 * 60 * 1000) }), { nil: undefined }),
        time: fc.option(fc.string({ minLength: 1 }), { nil: undefined }),
        organizer: fc.constant(new mongoose.Types.ObjectId()),
        featuredImage: fc.webUrl()
      }).filter(data => 
        !data.title || !data.description || !data.category || 
        !data.eventType || !data.date || !data.time
      );

      await fc.assert(fc.asyncProperty(
        incompleteEventGen,
        async (eventData) => {
          const event = new Event(eventData);
          
          await expect(event.save()).rejects.toThrow();
        }
      ), { numRuns: 50 });
    });

    it('should reject invalid event types', async () => {
      const invalidEventTypeGen = fc.string().filter(s => 
        !['physical', 'online', 'hybrid'].includes(s)
      );

      await fc.assert(fc.asyncProperty(
        validEventDataGen,
        invalidEventTypeGen,
        async (baseData, invalidType) => {
          const eventData = { ...baseData, eventType: invalidType as any };
          const event = new Event(eventData);
          
          await expect(event.save()).rejects.toThrow();
        }
      ), { numRuns: 50 });
    });

    it('should reject invalid visibility options', async () => {
      const invalidVisibilityGen = fc.string().filter(s => 
        !['public', 'private'].includes(s)
      );

      await fc.assert(fc.asyncProperty(
        validEventDataGen,
        invalidVisibilityGen,
        async (baseData, invalidVisibility) => {
          const eventData = { ...baseData, visibility: invalidVisibility as any };
          const event = new Event(eventData);
          
          await expect(event.save()).rejects.toThrow();
        }
      ), { numRuns: 50 });
    });
  });

  /**
   * **Feature: event-management-core, Property 2: Location validation by event type**
   * For any event, if the event type is physical then a physical address should be required, 
   * and if the event type is online then a meeting link should be required
   * **Validates: Requirements 1.3**
   */
  describe('Property 2: Location validation by event type', () => {
    const nonEmptyStringGen = (minLength: number, maxLength: number) => 
      fc.string({ minLength, maxLength }).filter(s => s.trim().length >= minLength);
    
    const baseEventDataGen = fc.record({
      title: nonEmptyStringGen(1, 100),
      description: nonEmptyStringGen(10, 1000),
      category: fc.constantFrom('music', 'sports', 'business', 'technology'),
      date: fc.date({ min: new Date(Date.now() + 24 * 60 * 60 * 1000) }),
      time: nonEmptyStringGen(1, 20),
      organizer: fc.constant(new mongoose.Types.ObjectId()),
      featuredImage: fc.webUrl()
    });

    it('should require physical address for physical events', async () => {
      await fc.assert(fc.asyncProperty(
        baseEventDataGen,
        async (baseData) => {
          const physicalEventData = {
            ...baseData,
            eventType: 'physical' as const,
            location: {
              venue: 'Test Venue',
              address: '123 Test St',
              city: 'Test City',
              state: 'Test State'
            }
          };
          
          const event = new Event(physicalEventData);
          const savedEvent = await event.save();
          
          expect(savedEvent.location.venue).toBe('Test Venue');
          expect(savedEvent.location.address).toBe('123 Test St');
        }
      ), { numRuns: 50 });
    });

    it('should reject physical events without required address fields', async () => {
      await fc.assert(fc.asyncProperty(
        baseEventDataGen,
        async (baseData) => {
          const incompletePhysicalEvent = {
            ...baseData,
            eventType: 'physical' as const,
            location: {} // Missing required fields
          };
          
          const event = new Event(incompletePhysicalEvent);
          
          await expect(event.save()).rejects.toThrow();
        }
      ), { numRuns: 50 });
    });

    it('should require online link for online events', async () => {
      await fc.assert(fc.asyncProperty(
        baseEventDataGen,
        fc.webUrl(),
        async (baseData, onlineLink) => {
          const onlineEventData = {
            ...baseData,
            eventType: 'online' as const,
            location: {
              onlineLink: onlineLink
            }
          };
          
          const event = new Event(onlineEventData);
          const savedEvent = await event.save();
          
          expect(savedEvent.location.onlineLink).toBe(onlineLink);
        }
      ), { numRuns: 50 });
    });

    it('should reject online events without online link', async () => {
      await fc.assert(fc.asyncProperty(
        baseEventDataGen,
        async (baseData) => {
          const incompleteOnlineEvent = {
            ...baseData,
            eventType: 'online' as const,
            location: {} // Missing online link
          };
          
          const event = new Event(incompleteOnlineEvent);
          
          await expect(event.save()).rejects.toThrow();
        }
      ), { numRuns: 50 });
    });

    it('should require both address and online link for hybrid events', async () => {
      await fc.assert(fc.asyncProperty(
        baseEventDataGen,
        fc.webUrl(),
        async (baseData, onlineLink) => {
          const hybridEventData = {
            ...baseData,
            eventType: 'hybrid' as const,
            location: {
              venue: 'Test Venue',
              address: '123 Test St',
              city: 'Test City',
              state: 'Test State',
              onlineLink: onlineLink
            }
          };
          
          const event = new Event(hybridEventData);
          const savedEvent = await event.save();
          
          expect(savedEvent.location.venue).toBe('Test Venue');
          expect(savedEvent.location.onlineLink).toBe(onlineLink);
        }
      ), { numRuns: 50 });
    });
  });
});