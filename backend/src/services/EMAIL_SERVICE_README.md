# Email Service Documentation

## Overview

The EmailService provides a robust email sending system with automatic retry logic, template rendering, and failed email queueing for the Evince Events platform.

## Features

- **Template-based emails**: Pre-designed, responsive HTML email templates
- **Automatic retry logic**: 3 attempts with exponential backoff (1s, 2s, 4s)
- **Failed email queue**: Emails that fail all retries are queued for manual review
- **XSS protection**: Automatic HTML escaping of template data
- **Multiple templates**: Support for various email types

## Available Templates

1. **ticket-confirmation**: Sent after successful ticket purchase
2. **welcome**: Sent when a new user registers
3. **password-reset**: Sent when user requests password reset
4. **payout-confirmation**: Sent when organizer payout is processed

## Usage

### Basic Usage

```typescript
import { EmailService } from './services/EmailService';

const emailService = new EmailService();

// Send a welcome email
await emailService.sendEmail({
  to: 'user@example.com',
  subject: 'Welcome to Evince Events',
  template: 'welcome',
  data: {
    firstName: 'John',
    dashboardUrl: 'https://evinceevents.com/dashboard'
  }
});
```

### Template Data Requirements

#### Ticket Confirmation
```typescript
{
  firstName: string;
  eventTitle: string;
  eventDate: string;
  eventTime: string;
  venueName: string;
  venueAddress: string;
  ticketCount: string;
  orderNumber: string;
  totalAmount: string;
  dashboardUrl: string;
}
```

#### Welcome Email
```typescript
{
  firstName: string;
  dashboardUrl: string;
}
```

#### Password Reset
```typescript
{
  firstName: string;
  resetUrl: string;
}
```

#### Payout Confirmation
```typescript
{
  firstName: string;
  amount: string;
  currency: string;
  reference: string;
  paymentMethod: string;
  grossSales: string;
  commission: string;
  processingFees: string;
  dashboardUrl: string;
}
```

## Retry Logic

The EmailService automatically retries failed emails with exponential backoff:

1. **First attempt**: Immediate
2. **Second attempt**: After 1 second
3. **Third attempt**: After 2 seconds (total 3 seconds from first)
4. **Fourth attempt**: After 4 seconds (total 7 seconds from first)

If all attempts fail, the email is queued in the database for manual review.

## Failed Email Queue

### Viewing Failed Emails

```typescript
const emailService = new EmailService();
const failedEmails = await emailService.getFailedEmails(50); // Get last 50 failed emails
```

### Retrying Failed Emails

```typescript
const emailService = new EmailService();
const result = await emailService.retryFailedEmail(emailId);

if (result.success) {
  console.log('Email sent successfully');
} else {
  console.error('Retry failed:', result.error);
}
```

## Environment Variables

Required environment variables in `.env`:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_EMAIL=your-email@gmail.com
SMTP_PASSWORD=your-app-password
FROM_NAME=Evince Events
FROM_EMAIL=noreply@evinceevents.com
```

## Error Handling

The EmailService handles errors gracefully:

- **Template not found**: Returns error immediately
- **SMTP errors**: Retries with exponential backoff
- **Network errors**: Retries with exponential backoff
- **All retries failed**: Queues email and returns error

## Security

- **XSS Protection**: All template data is automatically HTML-escaped
- **No sensitive data logging**: Email content is not logged
- **Secure SMTP**: Uses TLS encryption for email transmission

## Testing

Run the test script to verify email functionality:

```bash
# Set TEST_EMAIL in .env first
TEST_EMAIL=your-test-email@example.com

# Run test
npx ts-node test-email-service.ts
```

## Adding New Templates

1. Create a new template file in `src/utils/emailTemplates/`:

```typescript
// src/utils/emailTemplates/my-template.ts
export const myTemplate = {
  html: `
    <!DOCTYPE html>
    <html>
    <body>
      <h1>Hello {{firstName}}</h1>
      <p>{{message}}</p>
    </body>
    </html>
  `
};
```

2. Export it from `src/utils/emailTemplates/index.ts`:

```typescript
export { myTemplate } from './my-template';
```

3. Load it in EmailService constructor:

```typescript
this.templates.set('my-template', myTemplate);
```

## Best Practices

1. **Always provide all required template data**: Missing data will show as empty strings
2. **Use descriptive subjects**: Help users identify email purpose
3. **Test templates**: Use the test script before deploying
4. **Monitor failed queue**: Regularly check and retry failed emails
5. **Keep templates responsive**: Test on mobile and desktop email clients

## Database Schema

### EmailQueue Model

```typescript
{
  to: string;              // Recipient email
  subject: string;         // Email subject
  template: string;        // Template name
  data: object;           // Template data
  status: 'pending' | 'sent' | 'failed';
  attempts: number;       // Number of send attempts
  lastAttempt: Date;      // Last attempt timestamp
  error: string;          // Error message if failed
  sentAt: Date;           // Sent timestamp
  createdAt: Date;        // Created timestamp
  updatedAt: Date;        // Updated timestamp
}
```

## Performance Considerations

- Templates are loaded once at initialization
- Failed emails are queued asynchronously
- Retry delays are minimal (max 7 seconds total)
- Database queries are indexed for performance

## Troubleshooting

### Emails not sending

1. Check SMTP credentials in `.env`
2. Verify SMTP server allows connections
3. Check firewall/network settings
4. Review failed email queue for errors

### Template rendering issues

1. Verify all required data fields are provided
2. Check for special characters that need escaping
3. Test template with sample data

### High failure rate

1. Check SMTP server status
2. Verify email rate limits
3. Review error messages in failed queue
4. Consider using a dedicated email service (SendGrid, Mailgun)
