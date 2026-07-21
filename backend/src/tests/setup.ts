import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';

let mongod: MongoMemoryServer;

beforeAll(async () => {
  // Start in-memory MongoDB instance
  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  
  // Set test environment variable
  process.env.MONGODB_TEST_URI = uri;
  process.env.NODE_ENV = 'test';
});

afterAll(async () => {
  // Clean up
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  
  if (mongod) {
    await mongod.stop();
  }
});

// Increase timeout for property-based tests
jest.setTimeout(30000);