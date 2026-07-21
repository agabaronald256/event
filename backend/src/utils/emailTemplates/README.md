# Email Templates Documentation

This directory contains all email templates for the Evince Events platform. All templates follow a consistent branding and responsive design pattern.

## Available Templates

### 1. Ticket Confirmation (`ticket-confirmation`)
**Purpose**: Sent immediately after successful ticket purchase  
**Requirements**: 3.1, 3.2, 7.1, 7.2, 7.3, 7.4

**Required Data Fields**:
- `firstName` - Customer's first name
- `eventTitle` - Name of the event
- `eventDate` - Event date (formatted)
- `eventTime` - Event time
- `venueName` - Venue name
- `venueAddress` - Full venue address
- `ticketCount` - Number of tickets purchased
- `orderNumber` - Order reference number
- `totalAmount` - Total payment amount
- `currency` - Currency code (e.g., UGX, USD)
- `qrCodeUrl` - URL or data URI of the QR code image
- `ticketId` - Unique ticket identifier
- `dashboardUrl` - Link to user dashboard

**Features**:
- Displays QR code prominently for venue entry
- Shows complete event details
- Includes order summary
- Responsive design for mobile and desktop

---

### 2. Welcome Email (`welcome`)
**Purpose**: Sent when a new user registers  
**Requirements**: 6.1, 7.1, 7.2, 7.4

**Required Data Fields**:
- `firstName` - User's first name
- `dashboardUrl` - Link to user dashboard

**Features**:
- Welcomes new users
- Highlights platform features
- Encourages exploration

---

### 3. Password Reset (`password-reset`)
**Purpose**: Sent when user requests password reset  
**Requirements**: 3.5, 7.1, 7.2, 7.3, 7.4

**Required Data Fields**:
- `firstName` - User's first name
- `resetUrl` - Password reset link (expires in 1 hour)

**Features**:
- Secure reset link with expiry notice
- Security warning for unauthorized requests
- Alternative text link if button doesn't work

---

### 4. Payout Confirmation (`payout-confirmation`)
**Purpose**: Sent when organizer payout is processed  
**Requirements**: 12.4, 7.1, 7.2, 7.4

**Required Data Fields**:
- `firstName` - Organizer's first name
- `grossSales` - Total ticket sales
- `commission` - Platform commission amount
- `processingFees` - Payment processing fees
- `amount` - Net payout amount
- `currency` - Currency code
- `reference` - Payout reference number
- `paymentMethod` - Payment method used
- `dashboardUrl` - Link to organizer dashboard

**Features**:
- Clear financial breakdown
- Transaction details
- Processing time information

---

### 5. Refund Confirmation (`refund-confirmation`)
**Purpose**: Sent when a refund is processed  
**Requirements**: 4.3, 7.1, 7.2, 7.4

**Required Data Fields**:
- `firstName` - Customer's first name
- `eventTitle` - Name of the event
- `orderNumber` - Order reference number
- `refundType` - "Full" or "Partial"
- `originalAmount` - Original payment amount
- `refundAmount` - Amount being refunded
- `currency` - Currency code
- `refundDate` - Date refund was processed
- `refundReason` - Reason for refund
- `supportUrl` - Link to support page

**Features**:
- Clear refund amount display
- Complete refund details
- Processing time information
- Support contact option

---

### 6. Subscription Reminder (`subscription-reminder`)
**Purpose**: Sent 7 days before subscription renewal  
**Requirements**: 18.2, 7.1, 7.2, 7.4

**Required Data Fields**:
- `firstName` - Organizer's first name
- `planName` - Current subscription plan name
- `daysUntilExpiry` - Days until renewal
- `renewalDate` - Subscription renewal date
- `amount` - Renewal amount
- `currency` - Currency code
- `paymentMethod` - Current payment method
- `feature1`, `feature2`, `feature3`, `feature4` - Plan features
- `manageSubscriptionUrl` - Link to subscription management
- `updatePaymentUrl` - Link to update payment method

**Features**:
- Friendly reminder tone
- Clear renewal information
- Plan features reminder
- Easy access to manage subscription

---

### 7. Subscription Expired (`subscription-expired`)
**Purpose**: Sent when subscription expires and account is downgraded  
**Requirements**: 18.3, 7.1, 7.2, 7.4

**Required Data Fields**:
- `firstName` - Organizer's first name
- `planName` - Previous plan name
- `expiryDate` - Date subscription expired
- `feature1`, `feature2`, `feature3`, `feature4` - Premium features lost
- `renewSubscriptionUrl` - Link to renew subscription

**Features**:
- Clear status change notification
- Shows what changed (before/after)
- Lists limitations of Starter plan
- Highlights benefits of renewing
- Reassures data preservation

---

### 8. Admin Payout Failed (`admin-payout-failed`)
**Purpose**: Alert sent to admins when payout fails after all retries  
**Requirements**: 12.5, 9.1, 9.2

**Required Data Fields**:
- `payoutId` - Payout identifier
- `organizerId` - Organizer identifier
- `amount` - Payout amount
- `currency` - Currency code
- `attempts` - Number of retry attempts
- `error` - Error message
- `adminDashboardUrl` - Link to admin dashboard

**Features**:
- Urgent alert styling
- Complete error details
- Recommended action items
- Quick access to admin dashboard

---

## Design Guidelines

### Branding
All templates use the Evince Events brand colors:
- Primary gradient: `#ea580c` to `#dc2626` (orange to red)
- Success: `#10b981` to `#059669` (green)
- Warning: `#f59e0b` to `#d97706` (amber)
- Info: `#3b82f6` (blue)

### Typography
- Font family: Arial, sans-serif (widely supported)
- Headings: Bold, clear hierarchy
- Body text: 14-16px for readability

### Responsive Design
- Maximum width: 600px
- Table-based layout for email client compatibility
- Mobile-friendly padding and font sizes

### Security
- All dynamic content is HTML-escaped to prevent XSS
- No inline JavaScript
- External links use HTTPS

### Accessibility
- Semantic HTML structure
- Sufficient color contrast
- Alt text for images
- Clear call-to-action buttons

## Testing Email Templates

To test templates across different email clients, consider:
1. Gmail (web, iOS, Android)
2. Outlook (desktop, web)
3. Apple Mail (macOS, iOS)
4. Yahoo Mail
5. Mobile devices (various screen sizes)

## Usage Example

```typescript
import { EmailService } from '../services/EmailService';

const emailService = new EmailService();

// Send ticket confirmation
await emailService.sendEmail({
  to: 'customer@example.com',
  subject: 'Your Tickets for Summer Music Festival',
  template: 'ticket-confirmation',
  data: {
    firstName: 'John',
    eventTitle: 'Summer Music Festival',
    eventDate: 'July 15, 2024',
    eventTime: '6:00 PM',
    venueName: 'Kampala Serena Hotel',
    venueAddress: 'Kintu Road, Kampala, Uganda',
    ticketCount: 2,
    orderNumber: 'EVT-1234567890',
    totalAmount: '150,000',
    currency: 'UGX',
    qrCodeUrl: 'data:image/png;base64,...',
    ticketId: 'TKT-001',
    dashboardUrl: 'https://evinceevents.com/dashboard'
  }
});
```

## Maintenance

When updating templates:
1. Maintain consistent branding
2. Test across email clients
3. Ensure responsive design
4. Update this documentation
5. Verify all placeholder variables are documented
