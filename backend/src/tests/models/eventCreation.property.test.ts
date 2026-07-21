import * as fc from 'fast-check';
import mongoose from 'mongoose';
import { IEvent } from '../../../src/models/Event';
import UserModel, { IUser } from '../../../src/models/User';
import { MongoMemoryServer } from 'mongodb-memory-server';

// Test database setup
let mongoServer: MongoMemoryServer;

const connectDB = async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
};

const disconnectDB = async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
};

// Test setup
beforeAll(async () => {
  await connectDB();
  // Clear the database before running tests
  const EventModel = mongoose.model<IEvent>('Event');
  await Promise.all([
    EventModel.deleteMany({}),
    UserModel.deleteMany({})
  ]);
});

afterAll(async () => {
  await disconnectDB();
});

describe('Event Creation Property Tests', () => {
  // Interface for the test event data
  interface TestEventData {
    title: string;
    description: string;
    category: string;
    eventType: 'physical' | 'online' | 'hybrid';
    date: Date;
    endDate?: Date;
    location: {
      venue: string;
      address: string;
      city: string;
      state: string;
      coordinates?: {
        lat: number;
        lng: number;
      };
      onlineLink?: string;
    };
    organizer: mongoose.Types.ObjectId;
    featuredImage: string;
    images: string[];
    ticketTypes: Array<{
      name: string;
      description?: string;
      price: number;
      currency: string;
      quantity: number;
      sold: number;
      available: number;
      saleStartDate?: Date;
      saleEndDate?: Date;
      benefits?: string[];
      isActive: boolean;
    }>;
    status: 'draft' | 'published' | 'sold_out' | 'ended' | 'cancelled';
    visibility: 'public' | 'private';
    isApproved: boolean;
    tags: string[];
  }

  // Test data generator for valid events
  const validEventArb: fc.Arbitrary<TestEventData> = fc.record({
    title: fc.string({ minLength: 5, maxLength: 100 }),
    description: fc.string({ minLength: 10, maxLength: 5000 }),
    category: fc.oneof(
      ...['music', 'sports', 'business', 'technology', 'arts', 'food', 'health', 'education', 'other']
        .map(cat => fc.constant(cat))
    ),
    eventType: fc.oneof(
      fc.constant('physical' as const),
      fc.constant('online' as const),
      fc.constant('hybrid' as const)
    ),
    date: fc.date({
      min: new Date(Date.now() + 24 * 60 * 60 * 1000), // At least 1 day in the future
      max: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) // Max 1 year in the future
    }),
    endDate: fc.option(
      fc.date({
        min: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // At least 2 days in the future
        max: new Date(Date.now() + 366 * 24 * 60 * 60 * 1000) // Max 1 year + 1 day in the future
      }),
      { nil: undefined }
    ),
    location: fc.record({
      venue: fc.string({ minLength: 1, maxLength: 100 }),
      address: fc.string({ minLength: 5, maxLength: 200 }),
      city: fc.string({ minLength: 2, maxLength: 50 }),
      state: fc.string({ minLength: 2, maxLength: 50 }),
      coordinates: fc.option(fc.record({
        lat: fc.float({ min: -90, max: 90 }),
        lng: fc.float({ min: -180, max: 180 })
      })),
      onlineLink: fc.option(fc.webUrl())
    }),
    organizer: fc.constant(new mongoose.Types.ObjectId()),
    featuredImage: fc.webUrl(),
    images: fc.array(fc.webUrl(), { maxLength: 5 }),
    ticketTypes: fc.array(
      fc.record({
        name: fc.string({ minLength: 1, maxLength: 50 }),
        description: fc.option(fc.string({ minLength: 1, maxLength: 500 })),
        price: fc.float({ min: 0, max: 10000 }),
        currency: fc.constant('UGX'),
        quantity: fc.integer({ min: 1, max: 100000 }),
        sold: fc.constant(0),
        available: fc.constant(0), // Will be set in pre-save hook
        saleStartDate: fc.option(
          fc.date({ min: new Date(), max: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) })
        ),
        saleEndDate: fc.option(
          fc.date({ min: new Date(), max: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000) })
        ),
        benefits: fc.array(fc.string({ minLength: 1, maxLength: 100 }), { maxLength: 10 }),
        isActive: fc.boolean()
      }),
      { minLength: 1, maxLength: 10 }
    ),
    status: fc.constant('draft' as const),
    visibility: fc.oneof(fc.constant('public' as const), fc.constant('private' as const)),
    isApproved: fc.boolean(),
    tags: fc.array(fc.string({ minLength: 1, maxLength: 20 }), { maxLength: 10 })
  });

  // Property test for event creation validation
  it('should validate and save a valid event', async () => {
    await fc.assert(
      fc.asyncProperty(validEventArb, async (eventData) => {
        // Create a test user as the organizer
        const user = new UserModel({
          _id: eventData.organizer,
          email: 'test@example.com',
          password: 'Test@1234',
          firstName: 'Test',
          lastName: 'User',
          role: 'user',
          isVerified: true
        });
        await user.save();

        // Create the event
        const EventModel = mongoose.model<IEvent>('Event');
        const event = new EventModel(eventData);
        
        // Set the available tickets count to match quantity (since it's a new event)
        event.ticketTypes.forEach((ticketType: any) => {
          ticketType.available = ticketType.quantity;
        });

        // Save the event
        const savedEvent = await event.save();
        
        // Verify the event was saved with the correct data
        expect(savedEvent._id).toBeDefined();
        expect(savedEvent.title).toBe(eventData.title);
        expect(savedEvent.status).toBe('draft');
        
        // Verify ticket type quantities
        savedEvent.ticketTypes.forEach((ticketType: any, index: number) => {
          expect(ticketType.available).toBe(eventData.ticketTypes[index].quantity);
          expect(ticketType.sold).toBe(0);
        });

        // Clean up
        await Promise.all([
          EventModel.deleteOne({ _id: savedEvent._id }),
          UserModel.deleteOne({ _id: user._id })
        ]);
      }),
      { numRuns: 10 } // Run 10 test cases
    );
  }, 30000); // Increase timeout for property tests

  // Test for required fields
  it('should require all mandatory fields', async () => {
    const requiredFields = ['title', 'description', 'category', 'eventType', 'date', 'organizer', 'ticketTypes'];
    
    for (const field of requiredFields) {
      const eventData = (await fc.sample(
        validEventArb.filter(e => e.ticketTypes.length > 0),
        1
      ))[0];
      
      // Remove the required field
      const testEvent = { ...eventData } as any;
      delete testEvent[field];
      
      // Create and save the event
      const EventModel = mongoose.model<IEvent>('Event');
      const event = new EventModel(testEvent);
      
      // Expect validation to fail
      await expect(event.save()).rejects.toThrow(mongoose.Error.ValidationError);
    }
  });

  // Test for date validation
  it('should not allow events in the past', async () => {
    await fc.assert(
      fc.asyncProperty(
        validEventArb,
        fc.date({ max: new Date() }), // Past date
        async (eventData, pastDate) => {
          // Set event date to past
          const testEvent = { ...eventData, date: pastDate };
          
          // Create the event
          const EventModel = mongoose.model<IEvent>('Event');
          const event = new EventModel(testEvent);
          
          // Expect validation to fail
          await expect(event.save()).rejects.toThrow(mongoose.Error.ValidationError);
        }
      ),
      { numRuns: 5 }
    );
  });
});