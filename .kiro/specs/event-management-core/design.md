# Design Document

## Overview

The Event Management Core system is the foundational component of Evince Events V1 that enables comprehensive event lifecycle management. The system provides organizers with tools to create, manage, and analyze events while offering attendees an intuitive discovery and ticketing experience. Built on a modern Node.js/Express backend with React frontend, the system integrates with existing payment processing and authentication systems to deliver a complete event management platform optimized for African markets.

The architecture emphasizes scalability, reliability, and performance in low-bandwidth environments while maintaining data integrity and security throughout all operations.

## Architecture

### System Architecture

The system follows a three-tier architecture pattern:

**Presentation Layer (React Frontend)**
- React 19.2.1 with TypeScript for type safety
- TailwindCSS for responsive, mobile-first design
- React Query for efficient data fetching and caching
- React Router for client-side routing
- Socket.io client for real-time updates

**Application Layer (Node.js Backend)**
- Express.js server with TypeScript
- RESTful API design with clear resource endpoints
- JWT-based authentication and authorization
- Socket.io for real-time communication
- Middleware for validation, error handling, and security

**Data Layer (MongoDB)**
- MongoDB with Mongoose ODM for schema validation
- Optimized indexes for query performance
- Data aggregation pipelines for analytics
- Atomic operations for data consistency

### Integration Points

**Payment System Integration**
- Flutterwave adapter for payment processing
- Webhook handling for payment status updates
- Escrow service for fund management

**Email System Integration**
- Nodemailer for transactional emails
- Template-based email generation
- Queue system for reliable delivery

**File Storage Integration**
- Cloudinary for image upload and optimization
- CDN delivery for global performance

## Components and Interfaces

### Core Components

#### Event Management Service
```typescript
interface EventService {
  createEvent(eventData: CreateEventRequest): Promise<Event>
  updateEvent(eventId: string, updates: UpdateEventRequest): Promise<Event>
  publishEvent(eventId: string): Promise<Event>
  deleteEvent(eventId: string): Promise<void>
  getEvent(eventId: string): Promise<Event>
  getEventsByOrganizer(organizerId: string): Promise<Event[]>
  searchEvents(criteria: SearchCriteria): Promise<EventSearchResult>
}
```

#### Ticket Management Service
```typescript
interface TicketService {
  createTicketTypes(eventId: string, ticketTypes: TicketTypeRequest[]): Promise<TicketType[]>
  updateTicketType(ticketTypeId: string, updates: TicketTypeUpdate): Promise<TicketType>
  checkAvailability(eventId: string, ticketTypeId: string, quantity: number): Promise<boolean>
  reserveTickets(reservationRequest: TicketReservation): Promise<ReservationResult>
  generateTickets(orderId: string): Promise<Ticket[]>
}
```

#### Analytics Service
```typescript
interface AnalyticsService {
  trackEventView(eventId: string, viewerInfo: ViewerInfo): Promise<void>
  getEventAnalytics(eventId: string, timeRange: TimeRange): Promise<EventAnalytics>
  getOrganizerDashboard(organizerId: string): Promise<DashboardData>
  generateReport(reportRequest: ReportRequest): Promise<ReportData>
}
```

#### Check-in Service
```typescript
interface CheckInService {
  validateTicket(qrCode: string): Promise<TicketValidation>
  checkInAttendee(ticketId: string, checkInData: CheckInRequest): Promise<CheckInResult>
  getCheckInStatus(eventId: string): Promise<CheckInSummary>
  syncOfflineCheckIns(checkIns: OfflineCheckIn[]): Promise<SyncResult>
}
```

### API Endpoints

#### Event Management Endpoints
```
POST   /api/events                    # Create new event
GET    /api/events/:id                # Get event details
PUT    /api/events/:id                # Update event
DELETE /api/events/:id                # Delete event
POST   /api/events/:id/publish        # Publish event
GET    /api/events                    # Search/list events
GET    /api/events/:id/analytics      # Get event analytics
```

#### Ticket Management Endpoints
```
POST   /api/events/:id/tickets        # Create ticket types
PUT    /api/tickets/:id               # Update ticket type
GET    /api/tickets/:id/availability  # Check availability
POST   /api/tickets/reserve           # Reserve tickets
GET    /api/orders/:id/tickets        # Get order tickets
```

#### Dashboard Endpoints
```
GET    /api/dashboard/organizer       # Organizer dashboard data
GET    /api/dashboard/analytics       # Analytics summary
GET    /api/dashboard/events          # Organizer's events
POST   /api/dashboard/export          # Export data
```

#### Check-in Endpoints
```
POST   /api/checkin/validate          # Validate QR code
POST   /api/checkin/scan              # Check in attendee
GET    /api/checkin/:eventId/status   # Check-in summary
POST   /api/checkin/sync              # Sync offline check-ins
```

## Data Models

### Event Model
```typescript
interface Event {
  _id: ObjectId
  title: string
  description: string
  category: EventCategory
  eventType: 'physical' | 'online' | 'hybrid'
  date: Date
  endDate?: Date
  time: string
  location: {
    venue?: string
    address?: string
    city?: string
    state?: string
    coordinates?: { lat: number, lng: number }
    onlineLink?: string
  }
  organizer: ObjectId
  featuredImage: string
  images: string[]
  ticketTypes: TicketType[]
  status: EventStatus
  visibility: 'public' | 'private'
  isApproved: boolean
  tags: string[]
  analytics: {
    views: number
    uniqueViews: number
    totalTicketsSold: number
    revenue: number
  }
  createdAt: Date
  updatedAt: Date
}

type EventStatus = 'draft' | 'published' | 'sold_out' | 'ended' | 'cancelled'
type EventCategory = 'music' | 'sports' | 'business' | 'technology' | 'arts' | 'food' | 'health' | 'education' | 'other'
```

### Ticket Type Model
```typescript
interface TicketType {
  _id: ObjectId
  name: string
  description?: string
  price: number
  currency: string
  quantity: number
  sold: number
  available: number
  saleStartDate?: Date
  saleEndDate?: Date
  benefits?: string[]
  isActive: boolean
}
```

### Order Model (Enhanced)
```typescript
interface Order {
  _id: ObjectId
  event: ObjectId
  user: ObjectId
  customerInfo: CustomerInfo
  tickets: OrderTicket[]
  subtotal: number
  fees: number
  total: number
  currency: string
  exchangeRate?: number
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  paymentId?: string
  paymentGateway: 'flutterwave'
  status: OrderStatus
  orderNumber: string
  qrCodes: string[]
  refundAmount?: number
  refundReason?: string
  refundedAt?: Date
  createdAt: Date
  updatedAt: Date
}
```

### Ticket Model (Enhanced)
```typescript
interface Ticket {
  _id: ObjectId
  event: ObjectId
  user: ObjectId
  order: ObjectId
  ticketType: string
  ticketNumber: string
  qrCode: string
  status: TicketStatus
  checkInData?: {
    checkedIn: boolean
    checkInTime?: Date
    checkInLocation?: string
    checkInDevice?: string
  }
  customerInfo: CustomerInfo
  createdAt: Date
  updatedAt: Date
}

type TicketStatus = 'active' | 'used' | 'cancelled' | 'expired'
```

### Analytics Model
```typescript
interface EventAnalytics {
  _id: ObjectId
  event: ObjectId
  date: Date
  metrics: {
    views: number
    uniqueViews: number
    ticketsSold: number
    revenue: number
    conversionRate: number
    topTrafficSources: TrafficSource[]
    demographicData: DemographicData
  }
}

interface DashboardAnalytics {
  totalEvents: number
  totalTicketsSold: number
  totalRevenue: number
  activeEvents: number
  upcomingEvents: number
  recentActivity: Activity[]
  performanceMetrics: PerformanceMetric[]
}
```

### Team Management Model
```typescript
interface TeamMember {
  _id: ObjectId
  event: ObjectId
  user: ObjectId
  invitedBy: ObjectId
  role: TeamRole
  permissions: Permission[]
  status: 'pending' | 'active' | 'inactive'
  invitedAt: Date
  joinedAt?: Date
}

type TeamRole = 'admin' | 'finance' | 'checkin'
type Permission = 'view_analytics' | 'edit_event' | 'manage_tickets' | 'process_refunds' | 'checkin_attendees' | 'export_data'
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property Reflection

After analyzing all acceptance criteria, several properties were identified as redundant or could be consolidated:

- Requirements 2.4 and 2.5 both test publication validation - consolidated into Property 4
- Requirements 6.1 and 6.2 both test event detail page content - consolidated into Property 12
- Several properties test related inventory management concepts - kept separate as they validate different aspects

### Core Properties

**Property 1: Event creation validation**
*For any* event creation request, the system should reject requests missing required fields (title, description, category, date, time) and accept only valid event types (physical, online, hybrid) and visibility options (public, private)
**Validates: Requirements 1.1, 1.2, 1.5**

**Property 2: Location validation by event type**
*For any* event, if the event type is physical then a physical address should be required, and if the event type is online then a meeting link should be required
**Validates: Requirements 1.3**

**Property 3: Image upload validation**
*For any* file upload for event banners, the system should accept only valid image formats and optimize them for web display
**Validates: Requirements 1.4**

**Property 4: Event publication validation**
*For any* event publication attempt, the system should validate all required fields and at least one ticket type exists before allowing publication
**Validates: Requirements 2.4, 2.5, 3.5**

**Property 5: Draft event management**
*For any* organizer, viewing draft events should display only unpublished events with full edit capabilities, and deleting draft events should remove all associated data
**Validates: Requirements 2.1, 2.2, 2.3**

**Property 6: Ticket type uniqueness**
*For any* event, creating multiple ticket types should allow unique names within that event but reject duplicate names
**Validates: Requirements 3.1**

**Property 7: Ticket pricing flexibility**
*For any* ticket type, the system should accept both zero prices (free tickets) and positive prices (paid tickets) with custom amounts
**Validates: Requirements 3.2**

**Property 8: Inventory management**
*For any* ticket purchase, the system should enforce availability limits, prevent overselling, decrease available quantities on sales, and mark ticket types as sold out when quantity reaches zero
**Validates: Requirements 4.1, 4.2, 4.4**

**Property 9: QR code uniqueness**
*For any* ticket created, the system should generate a unique QR code that can be used for validation
**Validates: Requirements 4.3**

**Property 10: Inventory adjustment**
*For any* ticket quantity increase by an organizer, the additional tickets should become available for purchase
**Validates: Requirements 4.5**

**Property 11: Event discovery filtering**
*For any* event listing request, the system should display only public upcoming events in chronological order, and search filters should return only events matching the specified criteria
**Validates: Requirements 5.1, 5.2, 5.3, 5.4**

**Property 12: Event detail page completeness**
*For any* event detail page, the system should display all required event information including banner, title, description, date, time, location, organizer information, and all available ticket types with prices and availability
**Validates: Requirements 6.1, 6.2, 6.3, 6.4**

**Property 13: Sold out event handling**
*For any* event that is sold out, the system should display sold out status and disable purchase options
**Validates: Requirements 6.5**

**Property 14: Ticket email content**
*For any* ticket confirmation email, the email should include event details, ticket information, and QR codes
**Validates: Requirements 7.2**

**Property 15: User ticket access**
*For any* user account, accessing tickets should display all purchased tickets with QR codes and download options
**Validates: Requirements 7.3, 7.4**

**Property 16: PDF ticket generation**
*For any* ticket download request, the system should generate a PDF containing all necessary ticket information
**Validates: Requirements 7.5**

**Property 17: QR code check-in validation**
*For any* QR code scan, the system should validate the ticket, mark valid tickets as checked in, and display appropriate error messages for invalid or already used tickets
**Validates: Requirements 8.1, 8.2, 8.3**

**Property 18: Check-in idempotency**
*For any* ticket, multiple check-in attempts should record only the first successful check-in with timestamp and prevent duplicate check-ins
**Validates: Requirements 8.4**

**Property 19: Check-in status tracking**
*For any* event, viewing check-in status should display current attendance numbers and check-in list that updates as check-ins occur
**Validates: Requirements 8.5**

**Property 20: Payment success handling**
*For any* successful payment, the system should create tickets and trigger confirmation email generation
**Validates: Requirements 15.2**

**Property 21: Payment failure handling**
*For any* failed payment, the system should display error messages and allow retry without creating duplicate orders
**Validates: Requirements 15.3**

**Property 22: Payment audit logging**
*For any* payment transaction, the system should log all payment attempts and results for audit purposes
**Validates: Requirements 15.5**

**Property 23: Event state transitions**
*For any* event, the system should set initial state to Draft, transition to Published on publication, transition to Sold_Out when all tickets are sold, and update UI to reflect available actions for each state
**Validates: Requirements 16.1, 16.2, 16.3, 16.5**

**Property 24: Offline check-in functionality**
*For any* check-in operation when offline, the system should store check-ins locally, prevent duplicate scans during offline session, and synchronize with server when connectivity is restored
**Validates: Requirements 18.1, 18.2, 18.3**

**Property 25: Offline sync conflict resolution**
*For any* synchronization conflicts during offline sync, the system should apply first-scan-wins resolution and log conflicts for review
**Validates: Requirements 18.4**

**Property 26: Offline mode indicators**
*For any* offline mode activation, the system should display clear indicators showing offline status and pending sync count
**Validates: Requirements 18.5**

## Error Handling

### Error Categories

**Validation Errors**
- Input validation failures (missing required fields, invalid formats)
- Business rule violations (duplicate ticket names, overselling)
- Authentication and authorization failures

**System Errors**
- Database connection failures
- External service unavailability (payment gateway, email service)
- File upload and processing errors

**Network Errors**
- Connectivity issues during offline mode
- Timeout errors for external API calls
- Synchronization conflicts

### Error Handling Strategy

**Client-Side Error Handling**
```typescript
interface ErrorResponse {
  error: {
    code: string
    message: string
    details?: any
    field?: string
  }
}

// Centralized error handling
class ErrorHandler {
  static handleApiError(error: AxiosError): UserFriendlyError
  static handleValidationError(error: ValidationError): FormError[]
  static handleNetworkError(error: NetworkError): RetryableError
}
```

**Server-Side Error Handling**
```typescript
// Global error middleware
app.use((error: Error, req: Request, res: Response, next: NextFunction) => {
  logger.error('Unhandled error:', error)
  
  if (error instanceof ValidationError) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: error.message,
        details: error.details
      }
    })
  }
  
  // Handle other error types...
})
```

**Offline Error Handling**
- Queue failed operations for retry when online
- Provide clear feedback about offline limitations
- Graceful degradation of non-essential features

## Testing Strategy

### Dual Testing Approach

The system requires both unit testing and property-based testing to ensure comprehensive coverage:

**Unit Testing**
- Specific examples and edge cases
- Integration points between components
- Error conditions and boundary cases
- Mock external dependencies for isolated testing

**Property-Based Testing**
- Universal properties across all inputs
- Automated generation of test cases
- Verification of correctness properties defined in this document
- Minimum 100 iterations per property test

### Property-Based Testing Framework

**Technology Choice: fast-check**
- Mature TypeScript/JavaScript property-based testing library
- Excellent integration with Jest testing framework
- Rich set of generators for complex data types
- Shrinking capabilities for minimal failing examples

**Property Test Configuration**
```typescript
import fc from 'fast-check'

// Example property test configuration
describe('Event Management Properties', () => {
  it('Property 1: Event creation validation', () => {
    fc.assert(fc.property(
      eventDataGenerator(),
      (eventData) => {
        // Test property implementation
      }
    ), { numRuns: 100 })
  })
})
```

**Property Test Requirements**
- Each property-based test must run minimum 100 iterations
- Each test must be tagged with format: `**Feature: event-management-core, Property {number}: {property_text}**`
- Each correctness property must be implemented by a single property-based test
- Property tests must be placed close to implementation for early error detection

### Test Data Generators

**Event Data Generator**
```typescript
const eventDataGenerator = () => fc.record({
  title: fc.string({ minLength: 1, maxLength: 100 }),
  description: fc.string({ minLength: 10, maxLength: 1000 }),
  category: fc.constantFrom('music', 'sports', 'business', 'technology'),
  eventType: fc.constantFrom('physical', 'online', 'hybrid'),
  date: fc.date({ min: new Date() }),
  visibility: fc.constantFrom('public', 'private')
})
```

**Ticket Type Generator**
```typescript
const ticketTypeGenerator = () => fc.record({
  name: fc.string({ minLength: 1, maxLength: 50 }),
  price: fc.nat({ max: 100000 }),
  quantity: fc.integer({ min: 1, max: 1000 }),
  description: fc.option(fc.string({ maxLength: 200 }))
})
```

### Integration Testing

**API Integration Tests**
- End-to-end API workflows
- Payment gateway integration
- Email service integration
- File upload and processing

**Database Integration Tests**
- Data consistency across transactions
- Index performance validation
- Aggregation pipeline correctness

### Performance Testing

**Load Testing Scenarios**
- Concurrent ticket purchases
- High-volume event creation
- Analytics query performance
- Check-in system under load

**Optimization Targets**
- API response times < 200ms for 95th percentile
- Database queries < 100ms average
- Image optimization < 5 seconds
- Offline sync < 10 seconds for 100 check-ins

## Security Considerations

### Authentication and Authorization

**JWT-Based Authentication**
- Secure token generation and validation
- Token expiration and refresh mechanisms
- Role-based access control (RBAC)

**Permission Matrix**
```typescript
const permissions = {
  'organizer': ['create_event', 'edit_own_event', 'view_analytics'],
  'team_admin': ['edit_event', 'manage_team', 'view_analytics'],
  'team_finance': ['view_analytics', 'process_refunds'],
  'team_checkin': ['checkin_attendees', 'view_checkin_status']
}
```

### Data Protection

**Sensitive Data Handling**
- PII encryption at rest and in transit
- Payment data tokenization
- Secure file upload validation
- GDPR compliance for data export/deletion

**Input Validation and Sanitization**
- Server-side validation for all inputs
- SQL injection prevention through parameterized queries
- XSS prevention through output encoding
- File upload security (type validation, size limits)

### API Security

**Rate Limiting**
```typescript
const rateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP'
})
```

**CORS Configuration**
- Whitelist allowed origins
- Secure cookie settings
- HTTPS enforcement

## Performance Optimization

### Database Optimization

**Indexing Strategy**
```javascript
// Event indexes
db.events.createIndex({ "organizer": 1, "status": 1 })
db.events.createIndex({ "date": 1, "visibility": 1 })
db.events.createIndex({ "category": 1, "date": 1 })

// Order indexes
db.orders.createIndex({ "user": 1, "createdAt": -1 })
db.orders.createIndex({ "event": 1, "paymentStatus": 1 })

// Ticket indexes
db.tickets.createIndex({ "qrCode": 1 })
db.tickets.createIndex({ "event": 1, "status": 1 })
```

**Query Optimization**
- Aggregation pipelines for analytics
- Pagination for large result sets
- Projection to limit returned fields
- Connection pooling for database efficiency

### Caching Strategy

**Redis Caching**
```typescript
// Cache frequently accessed data
const cacheKeys = {
  EVENT_DETAILS: (id: string) => `event:${id}`,
  EVENT_ANALYTICS: (id: string) => `analytics:${id}`,
  USER_TICKETS: (userId: string) => `tickets:${userId}`
}

// Cache with TTL
await redis.setex(cacheKeys.EVENT_DETAILS(eventId), 300, JSON.stringify(event))
```

**Client-Side Caching**
- React Query for API response caching
- Service Worker for offline functionality
- Local Storage for user preferences

### Image Optimization

**Cloudinary Integration**
- Automatic format optimization (WebP, AVIF)
- Responsive image delivery
- Lazy loading implementation
- CDN distribution for global performance

## Deployment Architecture

### Infrastructure Components

**Application Servers**
- Node.js application instances
- Load balancer for high availability
- Auto-scaling based on demand
- Health checks and monitoring

**Database Layer**
- MongoDB replica set for high availability
- Read replicas for analytics queries
- Automated backups and point-in-time recovery
- Connection pooling and monitoring

**External Services**
- Flutterwave for payment processing
- Cloudinary for image management
- Email service (SendGrid/Mailgun)
- Redis for caching and sessions

### Monitoring and Logging

**Application Monitoring**
- Error tracking and alerting
- Performance metrics collection
- User activity analytics
- System health dashboards

**Logging Strategy**
```typescript
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
})
```

## Migration and Compatibility

### Data Migration Strategy

**Existing Data Compatibility**
- Backward compatibility with current Event and User models
- Gradual migration of existing orders and tickets
- Data validation during migration process

**Migration Scripts**
```typescript
// Example migration for new event states
const migrateEventStates = async () => {
  const events = await Event.find({ status: { $exists: true } })
  
  for (const event of events) {
    // Map old status to new state system
    if (event.status === 'published' && event.soldTickets >= event.totalTickets) {
      event.status = 'sold_out'
    }
    await event.save()
  }
}
```

### API Versioning

**Version Strategy**
- URL-based versioning (/api/v1/, /api/v2/)
- Backward compatibility for at least 2 versions
- Deprecation notices and migration guides
- Feature flags for gradual rollout

This design document provides a comprehensive foundation for implementing the Event Management Core system while ensuring scalability, reliability, and maintainability. The architecture supports the existing technology stack while introducing modern patterns for property-based testing and robust error handling.