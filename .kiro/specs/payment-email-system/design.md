# Design Document

## Overview

The Payment Integration & Email Notification System provides a production-ready payment processing infrastructure and comprehensive email communication system for Evince Events. The system integrates Flutterwave as the payment gateway to support mobile money (MTN, Airtel Money), card payments, and bank transfers across African markets. The system implements multi-currency support with real-time exchange rates and provides a robust transactional email system with branded templates.

The design emphasizes security (PCI compliance, webhook verification), reliability (idempotent operations, retry logic), and user experience (real-time status updates, immediate confirmations). The system handles the complete payment lifecycle from initiation through verification, refunds, and dispute resolution, while ensuring users receive timely, professional email notifications for all critical actions.

**Escrow & Commission System**: The platform implements an automated escrow system that holds funds until event completion, automatically calculates and deducts platform commission based on the organizer's subscription tier (3.5% for Starter, 2.9% for Professional, 2.5% for Enterprise), and processes payouts to organizers 24-48 hours after events conclude using Flutterwave's transfer API. This ensures the platform generates revenue while protecting both customers (refunds available before events) and organizers (guaranteed payouts after successful events).

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Frontend Layer                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   Checkout   │  │   Payment    │  │    Order     │          │
│  │     Page     │  │    Status    │  │   History    │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      API Gateway Layer                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   Payment    │  │   Webhook    │  │    Email     │          │
│  │  Controller  │  │   Handler    │  │  Controller  │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Business Logic Layer                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   Payment    │  │   Currency   │  │    Email     │          │
│  │   Service    │  │   Service    │  │   Service    │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Adapter Layer                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   Stripe     │  │ Flutterwave  │  │    SMTP      │          │
│  │   Adapter    │  │   Adapter    │  │   Client     │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    External Services                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   Stripe     │  │ Flutterwave  │  │    SMTP      │          │
│  │     API      │  │     API      │  │   Server     │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
└─────────────────────────────────────────────────────────────────┘
```

### Payment Flow Sequence

```
Customer          Frontend         Backend         Payment Gateway      Database
   │                 │                │                    │                │
   │  Select Tickets │                │                    │                │
   │────────────────>│                │                    │                │
   │                 │  POST /payment/initiate             │                │
   │                 │───────────────>│                    │                │
   │                 │                │  Create Order      │                │
   │                 │                │───────────────────>│                │
   │                 │                │  Create Payment    │                │
   │                 │                │───────────────────>│                │
   │                 │                │<───────────────────│                │
   │                 │<───────────────│  Payment URL       │                │
   │  Redirect       │                │                    │                │
   │────────────────────────────────────────────────────>│                │
   │                 │                │                    │                │
   │  Enter Card     │                │                    │                │
   │────────────────>│                │                    │                │
   │                 │                │    Webhook         │                │
   │                 │                │<───────────────────│                │
   │                 │                │  Verify Payment    │                │
   │                 │                │───────────────────>│                │
   │                 │                │  Create Tickets    │                │
   │                 │                │───────────────────>│                │
   │                 │                │  Send Email        │                │
   │                 │                │────────────────────────────────────>│
   │  Redirect Back  │                │                    │                │
   │<────────────────────────────────────────────────────│                │
   │                 │  GET /payment/verify/:ref           │                │
   │                 │───────────────>│                    │                │
   │                 │<───────────────│  Order Details     │                │
   │  Success Page   │                │                    │                │
   │<────────────────│                │                    │                │
```

### Escrow & Commission Flow

```
Payment Received → Escrow Created → Event Happens → Funds Released → Payout Processed
      │                  │                │               │                │
      │                  │                │               │                │
   Customer          Platform          Event Date      Escrow          Organizer
   pays $100         holds funds       passes          releases        receives
      │                  │                │               │             net amount
      │                  │                │               │                │
      ▼                  ▼                ▼               ▼                ▼
   ┌─────────┐      ┌─────────┐      ┌─────────┐   ┌─────────┐      ┌─────────┐
   │ Ticket  │      │ Escrow  │      │  Event  │   │ Release │      │ Payout  │
   │  $100   │─────>│  Held   │─────>│  Date   │──>│  Funds  │─────>│  $93.60 │
   └─────────┘      └─────────┘      └─────────┘   └─────────┘      └─────────┘
                         │                                                  │
                         │                                                  │
                    Commission                                         Breakdown:
                    Breakdown:                                         ─────────
                    ─────────                                          Gross: $100
                    Ticket: $100                                       Commission: -$3.50
                    Platform Fee: -$3.50 (3.5%)                        Processing: -$2.90
                    Processing: -$2.90 (2.9%)                          Net: $93.60
                    Held in Escrow: $93.60
```

### Escrow State Transitions

```
┌──────────────────────────────────────────────────────────────────┐
│                     ESCROW LIFECYCLE                              │
└──────────────────────────────────────────────────────────────────┘

    Payment Verified
           │
           ▼
    ┌──────────┐
    │   HELD   │ ◄─── Funds held until event date
    └──────────┘      (Refunds possible)
           │
           │ Event Date Passes
           │ (Automatic after 24-48 hours)
           ▼
    ┌──────────┐
    │ RELEASED │ ◄─── Ready for payout
    └──────────┘      (No refunds)
           │
           │ Payout Initiated
           │
           ▼
    ┌──────────┐
    │ PAID_OUT │ ◄─── Funds transferred to organizer
    └──────────┘

    Alternative Path:
    ┌──────────┐
    │   HELD   │
    └──────────┘
           │
           │ Event Cancelled
           │
           ▼
    ┌──────────┐
    │ REFUNDED │ ◄─── Funds returned to customer
    └──────────┘
```

## Components and Interfaces

### 1. Payment Adapter Interface

```typescript
interface PaymentAdapter {
  // Initialize a payment session
  initiate(params: PaymentInitParams): Promise<PaymentInitResult>;
  
  // Verify a payment by reference or transaction ID
  verify(referenceOrId: string): Promise<VerifiedPayment>;
  
  // Process incoming webhook from payment gateway
  processWebhook(req: Request): Promise<VerifiedPayment | null>;
  
  // Issue a refund for a completed payment
  refund(providerPaymentId: string, amount?: number): Promise<RefundResult>;
  
  // Get payment details
  getPaymentDetails(paymentId: string): Promise<PaymentDetails>;
}

interface PaymentInitParams {
  reference: string;
  amount: number;
  currency: string;
  redirectUrl: string;
  customer: CustomerInfo;
  meta: PaymentMetadata;
  description?: string;
  title?: string;
}

interface PaymentInitResult {
  paymentUrl: string;
  reference: string;
  paymentId?: string;
}

interface VerifiedPayment {
  status: 'successful' | 'failed' | 'pending';
  amount: number;
  currency: string;
  providerPaymentId: string;
  reference: string;
  meta: PaymentMetadata;
  paidAt?: Date;
}

interface RefundResult {
  success: boolean;
  refundId?: string;
  amount?: number;
  error?: string;
}
```

### 2. Flutterwave Adapter Implementation

```typescript
class FlutterwaveAdapter implements PaymentAdapter {
  private secretKey: string;
  private publicKey: string;
  private webhookSecret: string;
  private baseUrl: string;
  
  constructor(secretKey: string, publicKey: string, webhookSecret: string) {
    this.secretKey = secretKey;
    this.publicKey = publicKey;
    this.webhookSecret = webhookSecret;
    this.baseUrl = 'https://api.flutterwave.com/v3';
  }
  
  async initiate(params: PaymentInitParams): Promise<PaymentInitResult> {
    // Create Flutterwave Standard payment
    const response = await axios.post(
      `${this.baseUrl}/payments`,
      {
        tx_ref: params.reference,
        amount: params.amount,
        currency: params.currency,
        redirect_url: params.redirectUrl,
        customer: {
          email: params.customer.email,
          name: params.customer.name,
          phonenumber: params.customer.phonenumber
        },
        customizations: {
          title: params.title || 'Evince Events',
          description: params.description || 'Event Ticket Purchase',
          logo: 'https://evinceevents.com/logo.png'
        },
        meta: params.meta,
        payment_options: 'card,mobilemoney,ussd,banktransfer'
      },
      {
        headers: {
          Authorization: `Bearer ${this.secretKey}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    return {
      paymentUrl: response.data.data.link,
      reference: params.reference,
      paymentId: response.data.data.id
    };
  }
  
  async verify(transactionId: string): Promise<VerifiedPayment> {
    const response = await axios.get(
      `${this.baseUrl}/transactions/${transactionId}/verify`,
      {
        headers: {
          Authorization: `Bearer ${this.secretKey}`
        }
      }
    );
    
    const data = response.data.data;
    
    return {
      status: data.status === 'successful' ? 'successful' : 'failed',
      amount: data.amount,
      currency: data.currency,
      providerPaymentId: data.id.toString(),
      reference: data.tx_ref,
      meta: data.meta,
      paidAt: data.status === 'successful' ? new Date(data.created_at) : undefined
    };
  }
  
  async processWebhook(req: Request): Promise<VerifiedPayment | null> {
    const signature = req.headers['verif-hash'] as string;
    
    // Verify webhook signature
    if (signature !== this.webhookSecret) {
      console.error('Invalid webhook signature');
      return null;
    }
    
    const payload = req.body;
    
    if (payload.event === 'charge.completed' && payload.data.status === 'successful') {
      return {
        status: 'successful',
        amount: payload.data.amount,
        currency: payload.data.currency,
        providerPaymentId: payload.data.id.toString(),
        reference: payload.data.tx_ref,
        meta: payload.data.meta,
        paidAt: new Date(payload.data.created_at)
      };
    }
    
    return null;
  }
  
  async refund(transactionId: string, amount?: number): Promise<RefundResult> {
    try {
      const response = await axios.post(
        `${this.baseUrl}/transactions/${transactionId}/refund`,
        {
          amount: amount
        },
        {
          headers: {
            Authorization: `Bearer ${this.secretKey}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      return {
        success: response.data.status === 'success',
        refundId: response.data.data.id,
        amount: response.data.data.amount
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.message || error.message
      };
    }
  }
  
  async getPaymentDetails(transactionId: string): Promise<PaymentDetails> {
    const response = await axios.get(
      `${this.baseUrl}/transactions/${transactionId}/verify`,
      {
        headers: {
          Authorization: `Bearer ${this.secretKey}`
        }
      }
    );
    
    return response.data.data;
  }
}
```

### 3. Currency Service

```typescript
class CurrencyService {
  private cache: Map<string, ExchangeRates>;
  private cacheExpiry: number = 24 * 60 * 60 * 1000; // 24 hours
  private lastFetch: number = 0;
  
  async getExchangeRates(baseCurrency: string = 'UGX'): Promise<ExchangeRates> {
    const now = Date.now();
    
    // Return cached rates if still valid
    if (this.cache.has(baseCurrency) && (now - this.lastFetch) < this.cacheExpiry) {
      return this.cache.get(baseCurrency)!;
    }
    
    // Fetch fresh rates from API
    try {
      const response = await axios.get('https://api.exchangerate.host/latest', {
        params: {
          base: baseCurrency,
          symbols: 'USD,EUR,GBP,KES,TZS,RWF'
        }
      });
      
      const rates: ExchangeRates = {
        base: baseCurrency,
        rates: response.data.rates,
        timestamp: now
      };
      
      this.cache.set(baseCurrency, rates);
      this.lastFetch = now;
      
      return rates;
    } catch (error) {
      // Return cached rates or fallback rates on error
      if (this.cache.has(baseCurrency)) {
        return this.cache.get(baseCurrency)!;
      }
      
      // Fallback rates (approximate)
      return {
        base: baseCurrency,
        rates: {
          USD: 0.00026,
          EUR: 0.00024,
          GBP: 0.00021,
          KES: 0.034,
          TZS: 0.61,
          RWF: 0.34
        },
        timestamp: now
      };
    }
  }
  
  async convertAmount(
    amount: number,
    fromCurrency: string,
    toCurrency: string
  ): Promise<number> {
    if (fromCurrency === toCurrency) {
      return amount;
    }
    
    const rates = await this.getExchangeRates(fromCurrency);
    const rate = rates.rates[toCurrency];
    
    if (!rate) {
      throw new Error(`Exchange rate not available for ${toCurrency}`);
    }
    
    return Math.round(amount * rate * 100) / 100;
  }
}
```

### 4. Email Service

```typescript
class EmailService {
  private transporter: nodemailer.Transporter;
  private templates: Map<string, EmailTemplate>;
  
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: false,
      auth: {
        user: process.env.SMTP_EMAIL,
        pass: process.env.SMTP_PASSWORD
      }
    });
    
    this.templates = new Map();
    this.loadTemplates();
  }
  
  private loadTemplates() {
    // Load email templates
    this.templates.set('ticket-confirmation', ticketConfirmationTemplate);
    this.templates.set('welcome', welcomeTemplate);
    this.templates.set('password-reset', passwordResetTemplate);
    this.templates.set('agency-approved', agencyApprovedTemplate);
    this.templates.set('event-approved', eventApprovedTemplate);
    this.templates.set('refund-confirmation', refundConfirmationTemplate);
  }
  
  async sendEmail(options: EmailOptions): Promise<EmailResult> {
    const maxRetries = 3;
    let lastError: Error | null = null;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const template = this.templates.get(options.template);
        if (!template) {
          throw new Error(`Template ${options.template} not found`);
        }
        
        const html = this.renderTemplate(template, options.data);
        
        const info = await this.transporter.sendMail({
          from: `${process.env.FROM_NAME || 'Evince Events'} <${process.env.FROM_EMAIL || process.env.SMTP_EMAIL}>`,
          to: options.to,
          subject: options.subject,
          html: html
        });
        
        return {
          success: true,
          messageId: info.messageId
        };
      } catch (error: any) {
        lastError = error;
        console.error(`Email send attempt ${attempt} failed:`, error);
        
        if (attempt < maxRetries) {
          // Exponential backoff: 1s, 2s, 4s
          await this.delay(Math.pow(2, attempt - 1) * 1000);
        }
      }
    }
    
    // All retries failed
    return {
      success: false,
      error: lastError?.message || 'Unknown error'
    };
  }
  
  private renderTemplate(template: EmailTemplate, data: any): string {
    let html = template.html;
    
    // Replace placeholders with data
    Object.keys(data).forEach(key => {
      const placeholder = `{{${key}}}`;
      html = html.replace(new RegExp(placeholder, 'g'), this.escapeHtml(data[key]));
    });
    
    return html;
  }
  
  private escapeHtml(text: string): string {
    const map: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
  }
  
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
```

### 5. Payment Service

```typescript
class PaymentService {
  private adapter: PaymentAdapter;
  private currencyService: CurrencyService;
  private emailService: EmailService;
  
  constructor() {
    this.adapter = getPaymentAdapter();
    this.currencyService = new CurrencyService();
    this.emailService = new EmailService();
  }
  
  async initiatePayment(params: InitiatePaymentParams): Promise<PaymentInitResult> {
    // Validate event and ticket availability
    const event = await Event.findById(params.eventId);
    if (!event) {
      throw new Error('Event not found');
    }
    
    // Check ticket availability
    for (const ticket of params.tickets) {
      const ticketType = event.ticketTypes.find(t => t.name === ticket.ticketType);
      if (!ticketType) {
        throw new Error(`Ticket type ${ticket.ticketType} not found`);
      }
      
      const available = ticketType.quantity - ticketType.sold;
      if (ticket.quantity > available) {
        throw new Error(`Only ${available} tickets available for ${ticket.ticketType}`);
      }
    }
    
    // Calculate total amount in base currency (UGX)
    const totalUGX = params.tickets.reduce((sum, ticket) => {
      const ticketType = event.ticketTypes.find(t => t.name === ticket.ticketType)!;
      return sum + (ticketType.price * ticket.quantity);
    }, 0);
    
    // Convert to selected currency
    const amount = await this.currencyService.convertAmount(
      totalUGX,
      'UGX',
      params.currency
    );
    
    // Create order record
    const order = await Order.create({
      event: params.eventId,
      user: params.userId,
      customerInfo: params.customerInfo,
      tickets: params.tickets.map(t => {
        const type = event.ticketTypes.find(tt => tt.name === t.ticketType)!;
        return {
          ticketType: t.ticketType,
          quantity: t.quantity,
          price: type.price,
          name: type.name
        };
      }),
      subtotal: totalUGX,
      fees: Math.round(totalUGX * 0.05),
      total: totalUGX + Math.round(totalUGX * 0.05),
      paymentMethod: params.paymentMethod,
      paymentStatus: 'pending',
      status: 'pending'
    });
    
    // Generate unique reference
    const reference = `EVT-${Date.now()}-${order._id}`;
    
    // Initiate payment with gateway
    const result = await this.adapter.initiate({
      reference,
      amount,
      currency: params.currency,
      redirectUrl: `${process.env.FRONTEND_URL}/payment/callback`,
      customer: {
        email: params.customerInfo.email,
        name: `${params.customerInfo.firstName} ${params.customerInfo.lastName}`,
        phonenumber: params.customerInfo.phone
      },
      meta: {
        eventId: params.eventId,
        tickets: params.tickets,
        userId: params.userId,
        orderId: order._id.toString()
      },
      title: 'Evince Events',
      description: `Tickets for ${event.title}`
    });
    
    return result;
  }
  
  async verifyAndCompletePayment(reference: string): Promise<PaymentCompletionResult> {
    // Verify payment with gateway
    const verified = await this.adapter.verify(reference);
    
    if (verified.status !== 'successful') {
      return {
        success: false,
        message: 'Payment verification failed'
      };
    }
    
    // Check for duplicate processing (idempotency)
    const existingTickets = await Ticket.find({
      paymentId: verified.meta.orderId
    });
    
    if (existingTickets.length > 0) {
      return {
        success: true,
        message: 'Payment already processed',
        tickets: existingTickets,
        orderId: verified.meta.orderId
      };
    }
    
    // Update event ticket sales
    const event = await Event.findById(verified.meta.eventId);
    if (event) {
      for (const ticket of verified.meta.tickets) {
        const idx = event.ticketTypes.findIndex(t => t.name === ticket.ticketType);
        if (idx !== -1) {
          event.ticketTypes[idx].sold += ticket.quantity;
        }
      }
      await event.save();
    }
    
    // Create tickets with QR codes
    const tickets = await this.createTickets(verified);
    
    // Update order
    const order = await Order.findById(verified.meta.orderId);
    if (order) {
      order.paymentStatus = 'completed';
      order.status = 'confirmed';
      order.paymentId = verified.providerPaymentId;
      await order.save();
    }
    
    // Send confirmation email
    await this.sendTicketConfirmationEmail(verified.meta.userId, tickets, event!);
    
    return {
      success: true,
      message: 'Payment completed successfully',
      tickets,
      orderId: verified.meta.orderId
    };
  }
  
  private async createTickets(payment: VerifiedPayment): Promise<ITicket[]> {
    const tickets: ITicket[] = [];
    
    for (const ticketOrder of payment.meta.tickets) {
      for (let i = 0; i < ticketOrder.quantity; i++) {
        const qrData = {
          ticketId: `${payment.reference}-${ticketOrder.ticketType}-${i + 1}`,
          eventId: payment.meta.eventId,
          userId: payment.meta.userId,
          ticketType: ticketOrder.ticketType
        };
        
        const qrCode = await QRCode.toDataURL(JSON.stringify(qrData));
        
        const ticket = await Ticket.create({
          event: payment.meta.eventId,
          user: payment.meta.userId,
          order: payment.meta.orderId,
          ticketType: ticketOrder.ticketType,
          quantity: 1,
          totalPrice: ticketOrder.price,
          status: 'active',
          paymentId: payment.meta.orderId,
          qrCode,
          customerInfo: payment.meta.customerInfo
        });
        
        tickets.push(ticket);
      }
    }
    
    return tickets;
  }
  
  private async sendTicketConfirmationEmail(
    userId: string,
    tickets: ITicket[],
    event: IEvent
  ): Promise<void> {
    const user = await User.findById(userId);
    if (!user) return;
    
    await this.emailService.sendEmail({
      to: user.email,
      subject: `Ticket Confirmation - ${event.title}`,
      template: 'ticket-confirmation',
      data: {
        firstName: user.firstName,
        eventTitle: event.title,
        eventDate: event.date.toLocaleDateString(),
        eventTime: event.time,
        venueName: event.venue.name,
        venueAddress: `${event.venue.address}, ${event.venue.city}`,
        ticketCount: tickets.length,
        ticketDetails: tickets.map(t => ({
          type: t.ticketType,
          number: t.ticketNumber
        })),
        orderNumber: tickets[0].order.toString(),
        totalAmount: tickets.reduce((sum, t) => sum + t.totalPrice, 0)
      }
    });
  }
}
```

## Data Models

### Enhanced Order Model

```typescript
interface IOrder extends Document {
  event: ObjectId;
  user: ObjectId;
  customerInfo: CustomerInfo;
  tickets: OrderTicket[];
  subtotal: number;
  fees: number;
  total: number;
  currency: string; // NEW
  exchangeRate: number; // NEW
  paymentMethod: string;
  paymentStatus: 'pending' | 'completed' | 'failed' | 'refunded';
  paymentId?: string;
  paymentGateway: 'flutterwave'; // NEW
  status: 'pending' | 'confirmed' | 'cancelled';
  orderNumber: string;
  refundAmount?: number; // NEW
  refundReason?: string; // NEW
  refundedAt?: Date; // NEW
  createdAt: Date;
  updatedAt: Date;
}
```

### Payment Log Model (NEW)

```typescript
interface IPaymentLog extends Document {
  order: ObjectId;
  event: 'initiated' | 'verified' | 'completed' | 'failed' | 'refunded' | 'webhook_received';
  gateway: 'flutterwave';
  reference: string;
  amount: number;
  currency: string;
  status: string;
  gatewayResponse: any;
  errorMessage?: string;
  ipAddress?: string;
  userAgent?: string;
  createdAt: Date;
}
```

### Email Queue Model (NEW)

```typescript
interface IEmailQueue extends Document {
  to: string;
  subject: string;
  template: string;
  data: any;
  status: 'pending' | 'sent' | 'failed';
  attempts: number;
  lastAttempt?: Date;
  error?: string;
  sentAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
```

### Escrow Transaction Model (NEW)

```typescript
interface IEscrowTransaction extends Document {
  order: ObjectId;
  event: ObjectId;
  organizer: ObjectId;
  grossAmount: number;
  platformCommission: number;
  platformCommissionRate: number; // e.g., 0.035 for 3.5%
  paymentProcessingFee: number;
  netAmount: number; // Amount organizer will receive
  currency: string;
  status: 'held' | 'released' | 'refunded' | 'paid_out';
  heldAt: Date;
  releasedAt?: Date;
  paidOutAt?: Date;
  payoutReference?: string;
  eventDate: Date; // For automatic release calculation
  createdAt: Date;
  updatedAt: Date;
}
```

### Payout Model (NEW)

```typescript
interface IPayout extends Document {
  organizer: ObjectId;
  event?: ObjectId; // Optional: can be for single event or multiple events
  escrowTransactions: ObjectId[]; // References to escrow transactions included
  grossAmount: number;
  totalCommission: number;
  totalProcessingFees: number;
  netAmount: number;
  currency: string;
  paymentMethod: 'mobile_money' | 'bank_transfer' | 'check';
  paymentDetails: {
    accountNumber?: string;
    accountName?: string;
    bankName?: string;
    phoneNumber?: string;
    provider?: string; // MTN, Airtel, etc.
  };
  status: 'pending' | 'processing' | 'completed' | 'failed';
  payoutReference?: string;
  gatewayResponse?: any;
  attempts: number;
  lastAttemptAt?: Date;
  completedAt?: Date;
  failureReason?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

### Commission Report Model (NEW)

```typescript
interface ICommissionReport extends Document {
  period: {
    start: Date;
    end: Date;
  };
  totalGrossSales: number;
  totalCommission: number;
  totalPayouts: number;
  totalRefunds: number;
  totalEscrowBalance: number;
  commissionByPlan: {
    starter: number;
    professional: number;
    enterprise: number;
  };
  totalProcessingFees: number;
  transactionCount: number;
  organizerCount: number;
  generatedAt: Date;
  generatedBy: ObjectId;
}
```

### Subscription Model (NEW)

```typescript
interface ISubscription extends Document {
  user: ObjectId;
  plan: 'starter' | 'professional' | 'enterprise';
  status: 'trial' | 'active' | 'past_due' | 'cancelled' | 'expired';
  billingCycle: 'monthly' | 'yearly';
  amount: number;
  currency: string;
  startDate: Date;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  trialStart?: Date;
  trialEnd?: Date;
  cancelledAt?: Date;
  cancelAtPeriodEnd: boolean;
  paymentMethod?: {
    type: 'card' | 'mobile_money' | 'bank_transfer';
    last4?: string;
    brand?: string;
  };
  stripeSubscriptionId?: string;
  flutterwaveSubscriptionId?: string;
  metadata: {
    previousPlan?: string;
    upgradeDate?: Date;
    downgradeDate?: Date;
  };
  createdAt: Date;
  updatedAt: Date;
}
```

### Plan Limits Configuration

```typescript
interface PlanLimits {
  starter: {
    maxTicketsPerEvent: 100;
    maxEventsPerMonth: 10;
    customBranding: false;
    advancedAnalytics: false;
    emailMarketing: false;
    apiAccess: false;
    whiteLabel: false;
    dedicatedSupport: false;
    commissionRate: 0.035;
    monthlyFee: 0;
  };
  professional: {
    maxTicketsPerEvent: 1000;
    maxEventsPerMonth: 50;
    customBranding: true;
    advancedAnalytics: true;
    emailMarketing: true;
    apiAccess: false;
    whiteLabel: false;
    dedicatedSupport: false;
    commissionRate: 0.029;
    monthlyFee: 49000; // UGX
  };
  enterprise: {
    maxTicketsPerEvent: Infinity;
    maxEventsPerMonth: Infinity;
    customBranding: true;
    advancedAnalytics: true;
    emailMarketing: true;
    apiAccess: true;
    whiteLabel: true;
    dedicatedSupport: true;
    commissionRate: 0.025;
    monthlyFee: 149000; // UGX
  };
}
```

## Components and Interfaces (Continued)

### 8. Subscription Management Service

```typescript
class SubscriptionService {
  private planLimits: PlanLimits;
  
  constructor() {
    this.planLimits = {
      starter: {
        maxTicketsPerEvent: 100,
        maxEventsPerMonth: 10,
        customBranding: false,
        advancedAnalytics: false,
        emailMarketing: false,
        apiAccess: false,
        whiteLabel: false,
        dedicatedSupport: false,
        commissionRate: 0.035,
        monthlyFee: 0
      },
      professional: {
        maxTicketsPerEvent: 1000,
        maxEventsPerMonth: 50,
        customBranding: true,
        advancedAnalytics: true,
        emailMarketing: true,
        apiAccess: false,
        whiteLabel: false,
        dedicatedSupport: false,
        commissionRate: 0.029,
        monthlyFee: 49000
      },
      enterprise: {
        maxTicketsPerEvent: Infinity,
        maxEventsPerMonth: Infinity,
        customBranding: true,
        advancedAnalytics: true,
        emailMarketing: true,
        apiAccess: true,
        whiteLabel: true,
        dedicatedSupport: true,
        commissionRate: 0.025,
        monthlyFee: 149000
      }
    };
  }
  
  async createSubscription(
    userId: string,
    plan: 'starter' | 'professional' | 'enterprise',
    billingCycle: 'monthly' | 'yearly',
    paymentMethod?: any
  ): Promise<ISubscription> {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }
    
    const planConfig = this.planLimits[plan];
    const amount = billingCycle === 'yearly' 
      ? planConfig.monthlyFee * 10 // 17% discount for yearly
      : planConfig.monthlyFee;
    
    const now = new Date();
    const periodEnd = new Date(now);
    if (billingCycle === 'monthly') {
      periodEnd.setMonth(periodEnd.getMonth() + 1);
    } else {
      periodEnd.setFullYear(periodEnd.getFullYear() + 1);
    }
    
    // Create subscription
    const subscription = await Subscription.create({
      user: userId,
      plan,
      status: plan === 'starter' ? 'active' : 'trial', // Free trial for paid plans
      billingCycle,
      amount,
      currency: 'UGX',
      startDate: now,
      currentPeriodStart: now,
      currentPeriodEnd: periodEnd,
      trialStart: plan !== 'starter' ? now : undefined,
      trialEnd: plan !== 'starter' ? new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000) : undefined,
      cancelAtPeriodEnd: false,
      paymentMethod
    });
    
    // Update user's agency details
    if (user.agencyDetails) {
      user.agencyDetails.subscriptionPlan = plan === 'starter' ? 'basic' : plan === 'professional' ? 'premium' : 'enterprise';
      user.agencyDetails.subscriptionExpiry = periodEnd;
      await user.save();
    }
    
    return subscription;
  }
  
  async checkPlanLimit(
    userId: string,
    limitType: 'maxTicketsPerEvent' | 'maxEventsPerMonth' | 'customBranding' | 'advancedAnalytics' | 'emailMarketing' | 'apiAccess' | 'whiteLabel',
    value?: number
  ): Promise<{ allowed: boolean; limit?: number; current?: number; message?: string }> {
    const user = await User.findById(userId);
    if (!user || !user.agencyDetails) {
      return { allowed: false, message: 'User not found or not an agency' };
    }
    
    const subscription = await Subscription.findOne({
      user: userId,
      status: { $in: ['trial', 'active'] }
    }).sort({ createdAt: -1 });
    
    if (!subscription) {
      return { allowed: false, message: 'No active subscription found' };
    }
    
    const planConfig = this.planLimits[subscription.plan];
    const limit = planConfig[limitType];
    
    // For boolean features
    if (typeof limit === 'boolean') {
      return {
        allowed: limit,
        message: limit ? undefined : `This feature requires ${subscription.plan === 'starter' ? 'Professional' : 'Enterprise'} plan`
      };
    }
    
    // For numeric limits
    if (limitType === 'maxTicketsPerEvent' && value) {
      return {
        allowed: value <= limit,
        limit,
        current: value,
        message: value > limit ? `Your ${subscription.plan} plan allows maximum ${limit} tickets per event. Please upgrade to increase this limit.` : undefined
      };
    }
    
    if (limitType === 'maxEventsPerMonth') {
      // Count events created this month
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);
      
      const eventsThisMonth = await Event.countDocuments({
        organizer: userId,
        createdAt: { $gte: startOfMonth }
      });
      
      return {
        allowed: eventsThisMonth < limit,
        limit,
        current: eventsThisMonth,
        message: eventsThisMonth >= limit ? `You've reached your monthly limit of ${limit} events. Upgrade to create more events.` : undefined
      };
    }
    
    return { allowed: true };
  }
  
  async upgradePlan(
    userId: string,
    newPlan: 'professional' | 'enterprise',
    billingCycle: 'monthly' | 'yearly'
  ): Promise<ISubscription> {
    const currentSubscription = await Subscription.findOne({
      user: userId,
      status: { $in: ['trial', 'active'] }
    }).sort({ createdAt: -1 });
    
    if (!currentSubscription) {
      throw new Error('No active subscription found');
    }
    
    const oldPlan = currentSubscription.plan;
    const newPlanConfig = this.planLimits[newPlan];
    
    // Calculate prorated amount
    const daysRemaining = Math.ceil(
      (currentSubscription.currentPeriodEnd.getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );
    const totalDays = currentSubscription.billingCycle === 'monthly' ? 30 : 365;
    const proratedCredit = (currentSubscription.amount / totalDays) * daysRemaining;
    
    const newAmount = billingCycle === 'yearly'
      ? newPlanConfig.monthlyFee * 10
      : newPlanConfig.monthlyFee;
    
    const chargeAmount = Math.max(0, newAmount - proratedCredit);
    
    // Process payment for upgrade
    if (chargeAmount > 0) {
      // Payment processing logic here
      // This would integrate with Stripe/Flutterwave
    }
    
    // Update subscription
    currentSubscription.plan = newPlan;
    currentSubscription.billingCycle = billingCycle;
    currentSubscription.amount = newAmount;
    currentSubscription.status = 'active';
    currentSubscription.metadata.previousPlan = oldPlan;
    currentSubscription.metadata.upgradeDate = new Date();
    await currentSubscription.save();
    
    // Update user
    const user = await User.findById(userId);
    if (user && user.agencyDetails) {
      user.agencyDetails.subscriptionPlan = newPlan === 'professional' ? 'premium' : 'enterprise';
      await user.save();
    }
    
    // Send confirmation email
    await this.sendPlanChangeEmail(userId, oldPlan, newPlan, 'upgrade');
    
    return currentSubscription;
  }
  
  async downgradePlan(
    userId: string,
    newPlan: 'starter' | 'professional'
  ): Promise<ISubscription> {
    const currentSubscription = await Subscription.findOne({
      user: userId,
      status: 'active'
    }).sort({ createdAt: -1 });
    
    if (!currentSubscription) {
      throw new Error('No active subscription found');
    }
    
    const oldPlan = currentSubscription.plan;
    
    // Schedule downgrade at end of billing period
    currentSubscription.metadata.previousPlan = oldPlan;
    currentSubscription.metadata.downgradeDate = currentSubscription.currentPeriodEnd;
    currentSubscription.cancelAtPeriodEnd = true;
    await currentSubscription.save();
    
    // Create new subscription to start after current period
    const newSubscription = await Subscription.create({
      user: userId,
      plan: newPlan,
      status: 'scheduled',
      billingCycle: currentSubscription.billingCycle,
      amount: this.planLimits[newPlan].monthlyFee,
      currency: 'UGX',
      startDate: currentSubscription.currentPeriodEnd,
      currentPeriodStart: currentSubscription.currentPeriodEnd,
      currentPeriodEnd: new Date(currentSubscription.currentPeriodEnd.getTime() + 30 * 24 * 60 * 60 * 1000),
      cancelAtPeriodEnd: false
    });
    
    // Send confirmation email
    await this.sendPlanChangeEmail(userId, oldPlan, newPlan, 'downgrade');
    
    return newSubscription;
  }
  
  async handleSubscriptionExpiry(subscriptionId: string): Promise<void> {
    const subscription = await Subscription.findById(subscriptionId);
    if (!subscription) return;
    
    // Update subscription status
    subscription.status = 'expired';
    await subscription.save();
    
    // Downgrade user to starter plan
    const user = await User.findById(subscription.user);
    if (user && user.agencyDetails) {
      user.agencyDetails.subscriptionPlan = 'basic';
      await user.save();
    }
    
    // Send expiry notification
    await this.sendSubscriptionExpiryEmail(subscription.user.toString());
  }
  
  async sendPaymentReminder(subscriptionId: string): Promise<void> {
    const subscription = await Subscription.findById(subscriptionId).populate('user');
    if (!subscription) return;
    
    const user = subscription.user as any;
    const daysUntilExpiry = Math.ceil(
      (subscription.currentPeriodEnd.getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );
    
    const emailService = new EmailService();
    await emailService.sendEmail({
      to: user.email,
      subject: 'Subscription Payment Reminder',
      template: 'payment-reminder',
      data: {
        firstName: user.firstName,
        plan: subscription.plan,
        amount: subscription.amount,
        currency: subscription.currency,
        daysUntilExpiry,
        renewalDate: subscription.currentPeriodEnd.toLocaleDateString()
      }
    });
  }
  
  private async sendPlanChangeEmail(
    userId: string,
    oldPlan: string,
    newPlan: string,
    changeType: 'upgrade' | 'downgrade'
  ): Promise<void> {
    const user = await User.findById(userId);
    if (!user) return;
    
    const emailService = new EmailService();
    await emailService.sendEmail({
      to: user.email,
      subject: `Plan ${changeType === 'upgrade' ? 'Upgraded' : 'Downgraded'} Successfully`,
      template: 'plan-change',
      data: {
        firstName: user.firstName,
        oldPlan,
        newPlan,
        changeType
      }
    });
  }
  
  private async sendSubscriptionExpiryEmail(userId: string): Promise<void> {
    const user = await User.findById(userId);
    if (!user) return;
    
    const emailService = new EmailService();
    await emailService.sendEmail({
      to: user.email,
      subject: 'Your Subscription Has Expired',
      template: 'subscription-expired',
      data: {
        firstName: user.firstName
      }
    });
  }
}
```

### 9. Plan Enforcement Middleware

```typescript
// Middleware to check plan limits before event creation
export const checkEventCreationLimit = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user.id;
    const subscriptionService = new SubscriptionService();
    
    // Check monthly event limit
    const monthlyCheck = await subscriptionService.checkPlanLimit(
      userId,
      'maxEventsPerMonth'
    );
    
    if (!monthlyCheck.allowed) {
      return res.status(403).json({
        success: false,
        message: monthlyCheck.message,
        limit: monthlyCheck.limit,
        current: monthlyCheck.current
      });
    }
    
    // Check ticket quantity limit
    const ticketQuantity = req.body.ticketTypes?.reduce(
      (sum: number, t: any) => sum + t.quantity,
      0
    ) || 0;
    
    const ticketCheck = await subscriptionService.checkPlanLimit(
      userId,
      'maxTicketsPerEvent',
      ticketQuantity
    );
    
    if (!ticketCheck.allowed) {
      return res.status(403).json({
        success: false,
        message: ticketCheck.message,
        limit: ticketCheck.limit,
        current: ticketCheck.current
      });
    }
    
    next();
  } catch (error) {
    next(error);
  }
};

// Middleware to check feature access
export const checkFeatureAccess = (feature: string) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user.id;
      const subscriptionService = new SubscriptionService();
      
      const check = await subscriptionService.checkPlanLimit(
        userId,
        feature as any
      );
      
      if (!check.allowed) {
        return res.status(403).json({
          success: false,
          message: check.message || `This feature requires a higher plan`
        });
      }
      
      next();
    } catch (error) {
      next(error);
    }
  };
};
```

## Components and Interfaces (Continued - Payment Services)

### 6. Escrow Service

```typescript
class EscrowService {
  async createEscrowTransaction(order: IOrder, event: IEvent): Promise<IEscrowTransaction> {
    // Get organizer's subscription plan to determine commission rate
    const organizer = await User.findById(event.organizer);
    if (!organizer) {
      throw new Error('Organizer not found');
    }
    
    const commissionRate = this.getCommissionRate(organizer);
    
    // Calculate amounts
    const grossAmount = order.total;
    const platformCommission = Math.round(grossAmount * commissionRate);
    const paymentProcessingFee = order.fees; // Already calculated in order
    const netAmount = grossAmount - platformCommission - paymentProcessingFee;
    
    // Create escrow transaction
    const escrow = await EscrowTransaction.create({
      order: order._id,
      event: event._id,
      organizer: event.organizer,
      grossAmount,
      platformCommission,
      platformCommissionRate: commissionRate,
      paymentProcessingFee,
      netAmount,
      currency: order.currency || 'UGX',
      status: 'held',
      heldAt: new Date(),
      eventDate: event.date
    });
    
    return escrow;
  }
  
  private getCommissionRate(organizer: IUser): number {
    if (!organizer.agencyDetails) {
      return 0.035; // 3.5% for regular users (Starter)
    }
    
    const plan = organizer.agencyDetails.subscriptionPlan;
    
    switch (plan) {
      case 'basic':
        return 0.035; // 3.5% for Starter
      case 'premium':
        return 0.029; // 2.9% for Professional
      case 'enterprise':
        return 0.025; // 2.5% for Enterprise
      default:
        return 0.035;
    }
  }
  
  async releaseEscrowForEvent(eventId: string): Promise<void> {
    // Find all held escrow transactions for this event
    const escrowTransactions = await EscrowTransaction.find({
      event: eventId,
      status: 'held'
    });
    
    if (escrowTransactions.length === 0) {
      return;
    }
    
    // Update status to released
    await EscrowTransaction.updateMany(
      { event: eventId, status: 'held' },
      { 
        status: 'released',
        releasedAt: new Date()
      }
    );
    
    // Trigger payout creation
    await this.createPayoutForEvent(eventId);
  }
  
  async createPayoutForEvent(eventId: string): Promise<IPayout> {
    const event = await Event.findById(eventId);
    if (!event) {
      throw new Error('Event not found');
    }
    
    // Get all released escrow transactions for this event
    const escrowTransactions = await EscrowTransaction.find({
      event: eventId,
      status: 'released'
    });
    
    if (escrowTransactions.length === 0) {
      throw new Error('No released funds available for payout');
    }
    
    // Calculate totals
    const grossAmount = escrowTransactions.reduce((sum, t) => sum + t.grossAmount, 0);
    const totalCommission = escrowTransactions.reduce((sum, t) => sum + t.platformCommission, 0);
    const totalProcessingFees = escrowTransactions.reduce((sum, t) => sum + t.paymentProcessingFee, 0);
    const netAmount = escrowTransactions.reduce((sum, t) => sum + t.netAmount, 0);
    
    // Get organizer payment details
    const organizer = await User.findById(event.organizer);
    if (!organizer || !organizer.agencyDetails) {
      throw new Error('Organizer payment details not found');
    }
    
    // Create payout record
    const payout = await Payout.create({
      organizer: event.organizer,
      event: eventId,
      escrowTransactions: escrowTransactions.map(t => t._id),
      grossAmount,
      totalCommission,
      totalProcessingFees,
      netAmount,
      currency: escrowTransactions[0].currency,
      paymentMethod: 'mobile_money', // Default, should come from organizer settings
      paymentDetails: {
        phoneNumber: organizer.phone,
        provider: 'MTN' // Should come from organizer settings
      },
      status: 'pending',
      attempts: 0
    });
    
    // Process payout asynchronously
    this.processPayoutAsync(payout._id.toString());
    
    return payout;
  }
  
  private async processPayoutAsync(payoutId: string): Promise<void> {
    try {
      const payout = await Payout.findById(payoutId);
      if (!payout) return;
      
      // Update status to processing
      payout.status = 'processing';
      payout.attempts += 1;
      payout.lastAttemptAt = new Date();
      await payout.save();
      
      // Process payout through payment gateway
      // This would integrate with Flutterwave or Stripe for payouts
      const result = await this.executePayoutTransfer(payout);
      
      if (result.success) {
        // Update payout status
        payout.status = 'completed';
        payout.completedAt = new Date();
        payout.payoutReference = result.reference;
        payout.gatewayResponse = result.response;
        await payout.save();
        
        // Update escrow transactions
        await EscrowTransaction.updateMany(
          { _id: { $in: payout.escrowTransactions } },
          { 
            status: 'paid_out',
            paidOutAt: new Date(),
            payoutReference: result.reference
          }
        );
        
        // Send confirmation email
        await this.sendPayoutConfirmationEmail(payout);
      } else {
        // Handle failure
        if (payout.attempts >= 3) {
          payout.status = 'failed';
          payout.failureReason = result.error;
          await payout.save();
          
          // Notify admin
          await this.notifyAdminPayoutFailed(payout);
        } else {
          // Retry later
          payout.status = 'pending';
          await payout.save();
        }
      }
    } catch (error: any) {
      console.error('Payout processing error:', error);
    }
  }
  
  private async executePayoutTransfer(payout: IPayout): Promise<PayoutResult> {
    // This would integrate with actual payment gateway APIs
    // For Flutterwave: https://developer.flutterwave.com/docs/transfers
    // For Stripe: https://stripe.com/docs/payouts
    
    try {
      // Example Flutterwave transfer
      const response = await axios.post(
        'https://api.flutterwave.com/v3/transfers',
        {
          account_bank: payout.paymentDetails.provider,
          account_number: payout.paymentDetails.phoneNumber,
          amount: payout.netAmount,
          currency: payout.currency,
          narration: `Payout for event ${payout.event}`,
          reference: `PAYOUT-${Date.now()}-${payout._id}`,
          callback_url: `${process.env.API_URL}/webhooks/payout`,
          debit_currency: payout.currency
        },
        {
          headers: {
            Authorization: `Bearer ${process.env.FLUTTERWAVE_SECRET_KEY}`
          }
        }
      );
      
      return {
        success: response.data.status === 'success',
        reference: response.data.data.reference,
        response: response.data
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message
      };
    }
  }
  
  private async sendPayoutConfirmationEmail(payout: IPayout): Promise<void> {
    const organizer = await User.findById(payout.organizer);
    if (!organizer) return;
    
    const emailService = new EmailService();
    await emailService.sendEmail({
      to: organizer.email,
      subject: 'Payout Processed Successfully',
      template: 'payout-confirmation',
      data: {
        firstName: organizer.firstName,
        amount: payout.netAmount,
        currency: payout.currency,
        reference: payout.payoutReference,
        paymentMethod: payout.paymentMethod,
        grossSales: payout.grossAmount,
        commission: payout.totalCommission,
        processingFees: payout.totalProcessingFees
      }
    });
  }
  
  private async notifyAdminPayoutFailed(payout: IPayout): Promise<void> {
    // Send notification to admin about failed payout
    const emailService = new EmailService();
    await emailService.sendEmail({
      to: process.env.ADMIN_EMAIL || 'admin@evinceevents.com',
      subject: `Payout Failed - ${payout._id}`,
      template: 'admin-payout-failed',
      data: {
        payoutId: payout._id,
        organizerId: payout.organizer,
        amount: payout.netAmount,
        attempts: payout.attempts,
        error: payout.failureReason
      }
    });
  }
  
  async getOrganizerEarnings(organizerId: string): Promise<OrganizerEarnings> {
    // Get all escrow transactions for organizer
    const allTransactions = await EscrowTransaction.find({
      organizer: organizerId
    });
    
    // Calculate totals by status
    const held = allTransactions
      .filter(t => t.status === 'held')
      .reduce((sum, t) => sum + t.netAmount, 0);
    
    const released = allTransactions
      .filter(t => t.status === 'released')
      .reduce((sum, t) => sum + t.netAmount, 0);
    
    const paidOut = allTransactions
      .filter(t => t.status === 'paid_out')
      .reduce((sum, t) => sum + t.netAmount, 0);
    
    const totalGross = allTransactions.reduce((sum, t) => sum + t.grossAmount, 0);
    const totalCommission = allTransactions.reduce((sum, t) => sum + t.platformCommission, 0);
    
    return {
      totalGrossSales: totalGross,
      totalCommission,
      pendingInEscrow: held,
      availableForPayout: released,
      totalPaidOut: paidOut,
      netEarnings: paidOut + released + held
    };
  }
}
```

### 7. Commission Reporting Service

```typescript
class CommissionReportingService {
  async generateCommissionReport(
    startDate: Date,
    endDate: Date,
    generatedBy: string
  ): Promise<ICommissionReport> {
    // Get all completed escrow transactions in period
    const transactions = await EscrowTransaction.find({
      heldAt: { $gte: startDate, $lte: endDate },
      status: { $in: ['held', 'released', 'paid_out'] }
    }).populate('organizer');
    
    // Calculate totals
    const totalGrossSales = transactions.reduce((sum, t) => sum + t.grossAmount, 0);
    const totalCommission = transactions.reduce((sum, t) => sum + t.platformCommission, 0);
    
    // Get refunds in period
    const refunds = await Order.find({
      paymentStatus: 'refunded',
      refundedAt: { $gte: startDate, $lte: endDate }
    });
    const totalRefunds = refunds.reduce((sum, o) => sum + (o.refundAmount || 0), 0);
    
    // Get payouts in period
    const payouts = await Payout.find({
      completedAt: { $gte: startDate, $lte: endDate },
      status: 'completed'
    });
    const totalPayouts = payouts.reduce((sum, p) => sum + p.netAmount, 0);
    
    // Calculate escrow balance
    const escrowBalance = await EscrowTransaction.aggregate([
      { $match: { status: 'held' } },
      { $group: { _id: null, total: { $sum: '$netAmount' } } }
    ]);
    const totalEscrowBalance = escrowBalance[0]?.total || 0;
    
    // Commission by plan
    const commissionByPlan = {
      starter: 0,
      professional: 0,
      enterprise: 0
    };
    
    for (const transaction of transactions) {
      const rate = transaction.platformCommissionRate;
      if (rate === 0.035) commissionByPlan.starter += transaction.platformCommission;
      else if (rate === 0.029) commissionByPlan.professional += transaction.platformCommission;
      else if (rate === 0.025) commissionByPlan.enterprise += transaction.platformCommission;
    }
    
    // Calculate total processing fees
    const totalProcessingFees = transactions.reduce((sum, t) => sum + t.paymentProcessingFee, 0);
    
    // Create report
    const report = await CommissionReport.create({
      period: { start: startDate, end: endDate },
      totalGrossSales,
      totalCommission,
      totalPayouts,
      totalRefunds,
      totalEscrowBalance,
      commissionByPlan,
      totalProcessingFees,
      transactionCount: transactions.length,
      organizerCount: new Set(transactions.map(t => t.organizer.toString())).size,
      generatedAt: new Date(),
      generatedBy
    });
    
    return report;
  }
  
  async getPlatformFinancialSummary(): Promise<PlatformFinancialSummary> {
    // Get all-time totals
    const allTransactions = await EscrowTransaction.find({});
    
    const totalRevenue = allTransactions.reduce((sum, t) => sum + t.platformCommission, 0);
    const totalGrossSales = allTransactions.reduce((sum, t) => sum + t.grossAmount, 0);
    
    const escrowBalance = await EscrowTransaction.aggregate([
      { $match: { status: 'held' } },
      { $group: { _id: null, total: { $sum: '$netAmount' } } }
    ]);
    
    const pendingPayouts = await Payout.aggregate([
      { $match: { status: { $in: ['pending', 'processing'] } } },
      { $group: { _id: null, total: { $sum: '$netAmount' } } }
    ]);
    
    return {
      totalPlatformRevenue: totalRevenue,
      totalGrossSales,
      currentEscrowBalance: escrowBalance[0]?.total || 0,
      pendingPayouts: pendingPayouts[0]?.total || 0,
      averageCommissionRate: totalRevenue / totalGrossSales
    };
  }
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Payment Processing Properties

Property 1: Payment session creation
*For any* valid ticket purchase request, the system should create a payment session with the appropriate payment gateway based on currency and region
**Validates: Requirements 1.1, 2.1**

Property 2: Currency conversion accuracy
*For any* ticket price and target currency, the converted amount should use current exchange rates and be within 0.01% of the expected value
**Validates: Requirements 1.2**

Property 3: Ticket creation only after verification
*For any* payment, tickets should only exist in the database after payment verification returns successful status
**Validates: Requirements 1.4**

Property 4: Payment failure idempotency
*For any* failed payment attempt, no order or ticket records should be created, and retry attempts should not create duplicates
**Validates: Requirements 1.5**

Property 5: Gateway error handling
*For any* payment gateway failure, the system should log the error and send admin notification
**Validates: Requirements 2.5**

### Email Notification Properties

Property 6: Email content completeness
*For any* ticket confirmation email, the email should contain event details, ticket information, QR codes, and order number
**Validates: Requirements 3.2**

Property 7: Email retry with exponential backoff
*For any* failed email send, the system should retry up to 3 times with delays of 1s, 2s, and 4s
**Validates: Requirements 3.3**

Property 8: Email failure queue
*For any* email that fails all retry attempts, the email should be logged and added to manual review queue
**Validates: Requirements 3.4**

Property 9: Password reset token expiry
*For any* password reset request, the generated token should be valid for exactly 1 hour from creation
**Validates: Requirements 3.5**

### Refund Processing Properties

Property 10: Refund authorization
*For any* refund request, the system should verify the requester has permission to refund the order before processing
**Validates: Requirements 4.1**

Property 11: Refund side effects
*For any* successful refund, all associated tickets should be marked as cancelled and a refund confirmation email should be sent
**Validates: Requirements 4.3**

Property 12: Partial refund calculation
*For any* partial refund, the order's refunded amount should equal the sum of all partial refunds, and remaining balance should be correct
**Validates: Requirements 4.5**

### Webhook Security Properties

Property 13: Webhook signature verification
*For any* incoming webhook, the system should verify the signature matches the expected value using the gateway's secret
**Validates: Requirements 5.1**

Property 14: Invalid webhook rejection
*For any* webhook with invalid signature, the system should return 403 status and not process the webhook
**Validates: Requirements 5.2**

Property 15: Webhook idempotency
*For any* payment reference, processing multiple webhooks with the same reference should create tickets only once
**Validates: Requirements 5.3, 5.4**

### Escrow & Commission Properties

Property 16: Commission rate by plan
*For any* ticket sale, the platform commission should be exactly 3.5% for Starter, 2.9% for Professional, or 2.5% for Enterprise based on organizer's plan
**Validates: Requirements 11.1, 11.3**

Property 17: Escrow creation on payment
*For any* successful payment, an escrow transaction should be created with status 'held' and event date matching the event
**Validates: Requirements 11.2**

Property 18: Order total calculation
*For any* order, the total amount should equal the sum of ticket prices plus platform commission plus processing fees
**Validates: Requirements 11.4**

Property 19: Payout calculation accuracy
*For any* payout, the net amount should equal gross sales minus platform commission minus processing fees
**Validates: Requirements 12.2**

Property 20: Payout retry logic
*For any* failed payout, the system should retry up to 3 times, and if all fail, notify the organizer
**Validates: Requirements 12.5**

### Subscription & Plan Limit Properties

Property 21: Ticket limit enforcement
*For any* event creation request, if total tickets exceed the plan limit (100 for Starter, 1000 for Professional, unlimited for Enterprise), the system should reject with appropriate error
**Validates: Requirements 16.1, 16.2, 16.3, 16.4**

Property 22: Feature access by plan
*For any* feature request, access should be granted only if the organizer's plan includes that feature
**Validates: Requirements 17.1, 17.2, 17.3**

Property 23: Immediate feature access on upgrade
*For any* plan upgrade, all features of the new plan should be immediately accessible
**Validates: Requirements 17.4**

Property 24: Data preservation on downgrade
*For any* plan downgrade, existing event data should remain intact even if features are restricted
**Validates: Requirements 17.5**

## Error Handling

The system implements comprehensive error handling at multiple levels:

1. **Payment Gateway Errors**: Retry logic with exponential backoff, fallback to alternative gateways
2. **Email Delivery Failures**: Queue-based retry system with manual review for persistent failures
3. **Webhook Processing Errors**: Return appropriate HTTP status codes to trigger gateway retries
4. **Payout Failures**: Automatic retry with admin notification after exhausting attempts
5. **Subscription Expiry**: Graceful degradation to Starter plan with notification emails

## Testing Strategy

### Unit Testing

Unit tests will cover:
- Payment adapter implementations (Stripe, Flutterwave)
- Currency conversion calculations
- Commission calculation logic
- Email template rendering
- Escrow state transitions
- Subscription plan limit checks

### Property-Based Testing

Property-based tests will use **fast-check** (JavaScript/TypeScript property testing library) to verify:
- All correctness properties listed above
- Each property will run 100+ iterations with randomly generated inputs
- Tests will be tagged with property numbers for traceability

Example property test structure:
```typescript
// Feature: payment-email-system, Property 16: Commission rate by plan
fc.assert(
  fc.property(
    fc.record({
      plan: fc.constantFrom('starter', 'professional', 'enterprise'),
      ticketPrice: fc.integer({ min: 1000, max: 1000000 })
    }),
    ({ plan, ticketPrice }) => {
      const expectedRate = plan === 'starter' ? 0.035 : plan === 'professional' ? 0.029 : 0.025;
      const commission = calculateCommission(ticketPrice, plan);
      const actualRate = commission / ticketPrice;
      return Math.abs(actualRate - expectedRate) < 0.0001;
    }
  ),
  { numRuns: 100 }
);
```

### Integration Testing

Integration tests will verify:
- End-to-end payment flow from initiation to ticket creation
- Webhook processing with actual gateway test environments
- Email delivery through SMTP test server
- Escrow lifecycle from creation to payout
- Subscription upgrade/downgrade flows

### Security Testing

Security tests will verify:
- Webhook signature validation prevents unauthorized requests
- Payment data is never stored in plain text
- API endpoints enforce proper authentication and authorization
- Rate limiting prevents abuse
- SQL injection and XSS prevention in all inputs

