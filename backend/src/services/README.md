# Services Documentation

## PaymentService

The `PaymentService` handles the complete payment lifecycle from initiation through verification, ticket creation, and escrow transaction creation. It integrates with payment gateways (Flutterwave), manages currency conversion, and ensures idempotent payment processing.

### Overview

The payment service provides:
- Payment session initiation with gateway redirect
- Payment verification and completion
- Automatic ticket creation with QR codes
- Escrow transaction creation for commission tracking
- Idempotency checks to prevent duplicate processing
- Order total calculation with commission breakdown
- Webhook processing for asynchronous payment updates

### Key Methods

#### `initiatePayment(params): Promise<PaymentInitResult>`

Initiates a payment session with the payment gateway.

**Parameters:**
- `eventId`: Event ID for ticket purchase
- `userId`: User making the purchase
- `customerInfo`: Customer details (name, email, phone)
- `tickets`: Array of ticket types and quantities
- `currency`: Payment currency (UGX, USD, EUR, etc.)
- `paymentMethod`: Payment method (card, mobile_money, bank_transfer)

**Returns:** Payment URL for redirect and reference

**Process:**
1. Validates event exists and is published
2. Checks ticket availability
3. Calculates subtotal, fees, and total in base currency (UGX)
4. Converts to selected currency if needed
5. Creates order record with pending status
6. Logs payment initiation
7. Initiates payment with gateway
8. Returns payment URL for customer redirect

**Example:**
```typescript
const paymentService = new PaymentService();

const result = await paymentService.initiatePayment({
  eventId: '507f1f77bcf86cd799439011',
  userId: '507f1f77bcf86cd799439012',
  customerInfo: {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
    phone: '+256700000000'
  },
  tickets: [
    { ticketType: 'VIP', quantity: 2 },
    { ticketType: 'Regular', quantity: 3 }
  ],
  currency: 'UGX',
  paymentMethod: 'mobile_money'
});

// Redirect customer to result.paymentUrl
```

#### `verifyAndCompletePayment(reference): Promise<PaymentCompletionResult>`

Verifies a payment and completes the order with ticket creation.

**Parameters:**
- `reference`: Payment reference from gateway

**Returns:** Completion result with tickets and order

**Process:**
1. Verifies payment with gateway
2. Logs verification attempt
3. Checks for duplicate processing (idempotency)
4. Updates event ticket sales
5. Creates tickets with QR codes
6. Updates order status to completed
7. Creates escrow transaction
8. Logs completion

**Idempotency:** If tickets already exist for the order, returns existing tickets without creating duplicates.

**Example:**
```typescript
const result = await paymentService.verifyAndCompletePayment('EVT-1234567890-abc123');

if (result.success) {
  console.log(`Created ${result.tickets.length} tickets`);
  console.log(`Order ID: ${result.orderId}`);
}
```

#### `processWebhook(req): Promise<PaymentCompletionResult | null>`

Processes webhook notifications from payment gateway.

**Parameters:**
- `req`: Express request object with webhook payload

**Returns:** Completion result or null if invalid

**Process:**
1. Verifies webhook signature
2. Logs webhook receipt
3. Checks payment status
4. Checks for duplicate processing
5. Completes payment if successful

**Security:** Validates webhook signature to prevent fraud.

**Example:**
```typescript
// In webhook controller
app.post('/webhooks/flutterwave', async (req, res) => {
  const result = await paymentService.processWebhook(req);
  
  if (result) {
    res.status(200).json({ success: true });
  } else {
    res.status(400).json({ success: false });
  }
});
```

#### `calculateOrderTotal(ticketPrices, commissionRate): Object`

Calculates order total with commission and fees breakdown.

**Parameters:**
- `ticketPrices`: Array of ticket prices and quantities
- `commissionRate`: Platform commission rate (default: 0.035)

**Returns:** Object with subtotal, platformFee, processingFee, and total

**Example:**
```typescript
const breakdown = paymentService.calculateOrderTotal(
  [
    { ticketType: 'VIP', price: 50000, quantity: 2 },
    { ticketType: 'Regular', price: 20000, quantity: 3 }
  ],
  0.035 // 3.5% for Basic plan
);

console.log(`Subtotal: ${breakdown.subtotal} UGX`);
console.log(`Platform Fee: ${breakdown.platformFee} UGX`);
console.log(`Processing Fee: ${breakdown.processingFee} UGX`);
console.log(`Total: ${breakdown.total} UGX`);
```

### Ticket Creation with QR Codes

Each ticket includes:
- Unique ticket number
- QR code with embedded data:
  - Ticket number
  - Event ID and title
  - User ID
  - Ticket type
  - Order number
  - Validation code
- Customer information
- Payment reference

QR codes are generated as base64 data URLs for easy display and printing.

### Payment Flow

```
Customer → Initiate Payment → Gateway Redirect
                ↓
         Customer Pays
                ↓
         Gateway Webhook → Verify Payment
                ↓
         Create Tickets with QR Codes
                ↓
         Create Escrow Transaction
                ↓
         Send Confirmation Email
```

### Idempotency

The service implements idempotency at multiple levels:

1. **Webhook Processing**: Checks if tickets already exist before creating
2. **Payment Verification**: Returns existing tickets if already processed
3. **Order Creation**: Uses unique references to prevent duplicates

This ensures that:
- Duplicate webhooks don't create duplicate tickets
- Multiple verification calls are safe
- Payment failures don't leave orphaned records

### Currency Conversion

The service integrates with `CurrencyService` for:
- Real-time exchange rate fetching
- 24-hour rate caching
- Fallback rates on API failure
- Support for UGX, USD, EUR, GBP, KES, TZS, RWF

### Error Handling

Comprehensive error handling for:
- Event not found or not published
- Insufficient ticket availability
- Payment gateway failures
- Currency conversion errors
- Database errors

All errors are logged and returned with descriptive messages.

### Integration Points

**Models:**
- `User`: Customer information
- `Event`: Event details and ticket types
- `Order`: Order records and status
- `Ticket`: Ticket creation with QR codes
- `PaymentLog`: Audit trail of payment events

**Services:**
- `EscrowService`: Creates escrow transactions
- `CurrencyService`: Currency conversion

**External:**
- `FlutterwaveAdapter`: Payment gateway integration
- `QRCode`: QR code generation

### Requirements Validated

- **1.1**: ✓ Payment session creation with gateway
- **1.3**: ✓ Secure payment redirect
- **1.4**: ✓ Ticket creation only after verification
- **1.5**: ✓ Payment failure idempotency
- **11.4**: ✓ Order total calculation with commission

---

## EscrowService

The `EscrowService` handles the platform's escrow system for managing funds between payment receipt and organizer payout. It implements commission calculation based on subscription tiers and manages the complete payout lifecycle.

### Overview

The escrow system ensures:
- Funds are held securely until events complete
- Platform commission is calculated based on organizer's subscription plan
- Automatic payout processing after event dates
- Retry logic for failed payouts
- Comprehensive earnings tracking for organizers

### Commission Rates by Plan

| Plan | Commission Rate | Monthly Fee |
|------|----------------|-------------|
| Starter (Basic) | 3.5% | Free |
| Professional (Premium) | 2.9% | 49,000 UGX |
| Enterprise | 2.5% | 149,000 UGX |

### Key Methods

#### `createEscrowTransaction(order: IOrder, event: IEvent): Promise<IEscrowTransaction>`

Creates an escrow transaction when a payment is completed.

**Parameters:**
- `order`: The completed order
- `event`: The event associated with the order

**Returns:** The created escrow transaction

**Process:**
1. Retrieves organizer's subscription plan
2. Calculates commission rate based on plan
3. Computes platform commission and net amount
4. Creates escrow record with status 'held'

**Example:**
```typescript
const escrowService = new EscrowService();
const escrow = await escrowService.createEscrowTransaction(order, event);
console.log(`Commission: ${escrow.platformCommission} ${escrow.currency}`);
console.log(`Net to organizer: ${escrow.netAmount} ${escrow.currency}`);
```

#### `releaseEscrowForEvent(eventId: string): Promise<void>`

Releases all held escrow funds for an event after the event date passes.

**Parameters:**
- `eventId`: The event ID

**Process:**
1. Finds all escrow transactions with status 'held' for the event
2. Updates status to 'released'
3. Automatically triggers payout creation

**Usage:**
This method should be called by a cron job 24-48 hours after event completion.

**Example:**
```typescript
const escrowService = new EscrowService();
await escrowService.releaseEscrowForEvent(eventId);
```

#### `createPayoutForEvent(eventId: string): Promise<IPayout>`

Creates a payout record for an event with released escrow funds.

**Parameters:**
- `eventId`: The event ID

**Returns:** The created payout record

**Process:**
1. Aggregates all released escrow transactions for the event
2. Calculates total gross, commission, fees, and net amounts
3. Creates payout record with organizer payment details
4. Initiates asynchronous payout processing

**Example:**
```typescript
const escrowService = new EscrowService();
const payout = await escrowService.createPayoutForEvent(eventId);
console.log(`Payout created: ${payout.netAmount} ${payout.currency}`);
```

#### `getOrganizerEarnings(organizerId: string): Promise<OrganizerEarnings>`

Retrieves comprehensive earnings information for an organizer.

**Parameters:**
- `organizerId`: The organizer's user ID

**Returns:** Object containing:
- `totalGrossSales`: Total ticket sales before deductions
- `totalCommission`: Total platform commission charged
- `pendingInEscrow`: Funds currently held in escrow
- `availableForPayout`: Funds released and ready for payout
- `totalPaidOut`: Funds already paid to organizer
- `netEarnings`: Total net earnings (sum of all statuses)

**Example:**
```typescript
const escrowService = new EscrowService();
const earnings = await escrowService.getOrganizerEarnings(organizerId);

console.log(`Total Sales: ${earnings.totalGrossSales} UGX`);
console.log(`Commission: ${earnings.totalCommission} UGX`);
console.log(`Pending: ${earnings.pendingInEscrow} UGX`);
console.log(`Available: ${earnings.availableForPayout} UGX`);
console.log(`Paid Out: ${earnings.totalPaidOut} UGX`);
```

### Escrow Status Flow

```
Payment Completed
       ↓
   [HELD] ← Funds held until event date
       ↓
   Event Date Passes (24-48 hours)
       ↓
  [RELEASED] ← Ready for payout
       ↓
   Payout Initiated
       ↓
  [PAID_OUT] ← Funds transferred to organizer
```

### Payout Processing

The service includes automatic retry logic for failed payouts:

1. **First Attempt**: Immediate processing
2. **Retry 1**: If first attempt fails
3. **Retry 2**: If second attempt fails
4. **Retry 3**: Final attempt
5. **Failed**: After 3 attempts, marked as failed and admin is notified

### Integration with Payment Gateway

The service integrates with Flutterwave's Transfer API for payouts:

```typescript
POST https://api.flutterwave.com/v3/transfers
{
  "account_bank": "MTN",
  "account_number": "256700000000",
  "amount": 93500,
  "currency": "UGX",
  "narration": "Payout for event...",
  "reference": "PAYOUT-..."
}
```

### Error Handling

The service includes comprehensive error handling:

- **Organizer Not Found**: Throws error if event organizer doesn't exist
- **No Released Funds**: Throws error if attempting payout without released funds
- **Payout Failures**: Implements retry logic with admin notification
- **Database Errors**: Logs errors and maintains data consistency

### Future Enhancements

Planned improvements:
- Email notifications integration (currently placeholder)
- Support for multiple payment methods (bank transfer, check)
- Batch payout processing for multiple events
- Configurable payout schedules
- Dispute resolution workflow

### Testing

Run the commission calculation test:
```bash
npx ts-node test-escrow-logic.ts
```

This verifies:
- Commission rates for all plans
- Net amount calculations
- Processing fee deductions
- Commission savings between plans

### Requirements Validation

This service implements the following requirements:

- **11.1**: Commission calculation based on subscription plan
- **11.2**: Escrow creation on payment completion
- **11.3**: Correct commission rates (3.5%, 2.9%, 2.5%)
- **12.1**: Automatic escrow release after event date
- **12.2**: Payout calculation with commission and fee deductions
- **13.1**: Organizer earnings dashboard data
- **13.2**: Detailed earnings breakdown by status
