import fc from 'fast-check';
import mongoose from 'mongoose';
import Event from '../../../models/Event';
import Order from '../../../models/Order';
import Ticket from '../../../models/Ticket';
import TicketService from '../../../services/TicketService';

/**
 * **Feature: event-management-core, Property 9: QR code uniqueness**
 * 
 * For any ticket created, the system should generate a unique QR code 
 * that can be used for validation
 * 
 * **Validates: Requirements 4.3**
 */

describe('Property 9: QR code uniqueness', () => {
  beforeAll(async () => {
    const uri = process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/test';
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(uri);
    }
  });

  afterAll(async () => {
    await Event.deleteMany({});
    await Order.deleteMany({});
    await Ticket.deleteMany({});
  });

  afterEach(async () => {
    await Event.deleteMany({});
    await Order.deleteMany({});
    await Ticket.deleteMany({});
  });

  // Generators
  const validUserIdGen = () => fc.constant(new mongoose.Types.ObjectId());
  const validOrganizerIdGen = () => fc.constant(new mongoose.Types.ObjectId());
  
  const customerInfoGen = () => fc.record({
    firstName: fc.string({ minLength: 1, maxLength: 50 }).filter(s => s.trim().length > 0),
    lastName: fc.string({ minLength: 1, maxLength: 50 }).filter(s => s.trim().length > 0),
    email: fc.emailAddress(),
    phone: fc.string({ minLength: 10, maxLength: 15 }).filter(s => /^\+?[\d\s-()]+$/.test(s))
  });

  const createValidEvent = async (organizerId: mongoose.Types.ObjectId) => {
    const eventData = {
      title: 'Test Event',
      description: 'A test event for QR code testing',
      category: 'technology',
      eventType: 'physical',
      date: new Date(Date.now() + 86400000),
      time: '18:00',
      organizer: organizerId,
      featuredImage: 'https://example.com/image.jpg',
      location: { venue: 'Test Venue', address: '123 Test St', city: 'Test City', state: 'Test State' },
      ticketTypes: [{
        name: 'General Admission',
        price: 1000,
        currency: 'UGX',
        quantity: 100,
        sold: 0,
        available: 100,
        isActive: true
      }],
      status: 'published'
    };

    const event = new Event(eventData);
    await event.save();
    return event;
  };

  const createValidOrder = async (eventId: mongoose.Types.ObjectId, userId: mongoose.Types.ObjectId, customerInfo: any) => {
    const orderData = {
      event: eventId,
      user: userId,
      customerInfo,
      tickets: [{
        ticketType: 'General Admission',
        quantity: 1,
        price: 1000
      }],
      subtotal: 1000,
      fees: 0,
      total: 1000,
      currency: 'UGX',
      paymentMethod: 'mobile_money',
      paymentStatus: 'completed',
      status: 'confirmed',
      orderNumber: `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`
    };

    const order = new Order(orderData);
    await order.save();
    return order;
  };

  it('should generate unique QR codes for each ticket', async () => {
    await fc.assert(
      fc.asyncProperty(
        validOrganizerIdGen(),
        validUserIdGen(),
        customerInfoGen(),
        fc.integer({ min: 2, max: 10 }),
        async (organizerId, userId, customerInfo, ticketCount) => {
          const event = await createValidEvent(organizerId);
          
          // Create multiple orders to generate multiple tickets
          const orders = [];
          for (let i = 0; i < ticketCount; i++) {
            const order = await createValidOrder(event._id, userId, customerInfo);
            orders.push(order);
          }

          // Generate tickets for all orders
          const allTickets = [];
          for (const order of orders) {
            try {
              const tickets = await TicketService.generateTickets(order._id.toString());
              allTickets.push(...tickets);
            } catch (error) {
              console.error('Error generating tickets:', error);
              return false;
            }
          }

          // Verify all QR codes are unique
          const qrCodes = allTickets.map(ticket => ticket.qrCode);
          const uniqueQrCodes = new Set(qrCodes);

          return qrCodes.length === uniqueQrCodes.size && qrCodes.length === ticketCount;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should generate valid QR codes that can be retrieved', async () => {
    await fc.assert(
      fc.asyncProperty(
        validOrganizerIdGen(),
        validUserIdGen(),
        customerInfoGen(),
        async (organizerId, userId, customerInfo) => {
          const event = await createValidEvent(organizerId);
          const order = await createValidOrder(event._id, userId, customerInfo);

          try {
            // Generate tickets
            const tickets = await TicketService.generateTickets(order._id.toString());
            
            if (tickets.length === 0) {
              return false;
            }

            const ticket = tickets[0];

            // Verify QR code exists and is not empty
            if (!ticket.qrCode || ticket.qrCode.trim().length === 0) {
              return false;
            }

            // Verify we can retrieve the ticket by QR code
            const retrievedTicket = await TicketService.getTicketByQRCode(ticket.qrCode);
            
            return retrievedTicket !== null && 
                   retrievedTicket._id.toString() === ticket._id.toString();
          } catch (error) {
            console.error('Error in QR code validation:', error);
            return false;
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should generate different QR codes for tickets from different events', async () => {
    await fc.assert(
      fc.asyncProperty(
        validOrganizerIdGen(),
        validOrganizerIdGen(),
        validUserIdGen(),
        customerInfoGen(),
        async (organizer1, organizer2, userId, customerInfo) => {
          // Create two different events
          const event1 = await createValidEvent(organizer1);
          const event2 = await createValidEvent(organizer2);

          // Create orders for both events
          const order1 = await createValidOrder(event1._id, userId, customerInfo);
          const order2 = await createValidOrder(event2._id, userId, customerInfo);

          try {
            // Generate tickets for both orders
            const tickets1 = await TicketService.generateTickets(order1._id.toString());
            const tickets2 = await TicketService.generateTickets(order2._id.toString());

            if (tickets1.length === 0 || tickets2.length === 0) {
              return false;
            }

            // Verify QR codes are different
            return tickets1[0].qrCode !== tickets2[0].qrCode;
          } catch (error) {
            console.error('Error generating tickets for different events:', error);
            return false;
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should be idempotent - generating tickets multiple times for same order should return same tickets', async () => {
    await fc.assert(
      fc.asyncProperty(
        validOrganizerIdGen(),
        validUserIdGen(),
        customerInfoGen(),
        async (organizerId, userId, customerInfo) => {
          const event = await createValidEvent(organizerId);
          const order = await createValidOrder(event._id, userId, customerInfo);

          try {
            // Generate tickets first time
            const tickets1 = await TicketService.generateTickets(order._id.toString());
            
            // Generate tickets second time (should be idempotent)
            const tickets2 = await TicketService.generateTickets(order._id.toString());

            if (tickets1.length === 0 || tickets2.length === 0) {
              return false;
            }

            // Should return the same tickets with same QR codes
            return tickets1.length === tickets2.length &&
                   tickets1[0]._id.toString() === tickets2[0]._id.toString() &&
                   tickets1[0].qrCode === tickets2[0].qrCode;
          } catch (error) {
            console.error('Error in idempotency test:', error);
            return false;
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should generate QR codes that contain valid data structure', async () => {
    await fc.assert(
      fc.asyncProperty(
        validOrganizerIdGen(),
        validUserIdGen(),
        customerInfoGen(),
        async (organizerId, userId, customerInfo) => {
          const event = await createValidEvent(organizerId);
          const order = await createValidOrder(event._id, userId, customerInfo);

          try {
            // Generate tickets
            const tickets = await TicketService.generateTickets(order._id.toString());
            
            if (tickets.length === 0) {
              return false;
            }

            const ticket = tickets[0];

            // QR code should be a data URL (base64 encoded image)
            const qrCode = ticket.qrCode;
            
            // Should start with data:image/png;base64,
            return qrCode.startsWith('data:image/png;base64,') && qrCode.length > 50;
          } catch (error) {
            console.error('Error validating QR code structure:', error);
            return false;
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle ticket generation failure gracefully for invalid orders', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constant(new mongoose.Types.ObjectId().toString()), // Non-existent order ID
        async (fakeOrderId) => {
          try {
            await TicketService.generateTickets(fakeOrderId);
            return false; // Should have thrown an error
          } catch (error: any) {
            // Should throw an error for non-existent order
            return error.message.includes('Order not found') || 
                   error.message.includes('not found');
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should prevent ticket generation for incomplete payments', async () => {
    await fc.assert(
      fc.asyncProperty(
        validOrganizerIdGen(),
        validUserIdGen(),
        customerInfoGen(),
        fc.constantFrom('pending', 'failed', 'cancelled'),
        async (organizerId, userId, customerInfo, paymentStatus) => {
          const event = await createValidEvent(organizerId);
          
          // Create order with incomplete payment
          const orderData = {
            event: event._id,
            user: userId,
            customerInfo,
            tickets: [{
              ticketType: 'General Admission',
              quantity: 1,
              price: 1000
            }],
            subtotal: 1000,
            fees: 0,
            total: 1000,
            currency: 'UGX',
            paymentMethod: 'mobile_money',
            paymentStatus: paymentStatus, // Not completed
            status: 'pending',
            orderNumber: `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`
          };

          const order = new Order(orderData);
          await order.save();

          try {
            await TicketService.generateTickets(order._id.toString());
            return false; // Should have thrown an error
          } catch (error: any) {
            // Should throw an error for incomplete payment
            return error.message.includes('Payment must be completed') || 
                   error.message.includes('payment');
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});