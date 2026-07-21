/// <reference types="node" />

/**
 * Email Template Preview Generator
 * 
 * Generates HTML preview files for all email templates
 * that can be opened in browsers for visual testing
 */

import * as fs from 'fs';
import * as path from 'path';
import {
  ticketConfirmationTemplate,
  welcomeTemplate,
  passwordResetTemplate,
  payoutConfirmationTemplate,
  refundConfirmationTemplate,
  adminPayoutFailedTemplate,
  subscriptionReminderTemplate,
  subscriptionExpiredTemplate,
  EmailTemplate
} from './src/utils/emailTemplates';

interface TemplatePreview {
  name: string;
  filename: string;
  template: EmailTemplate;
  sampleData: Record<string, any>;
}

const previews: TemplatePreview[] = [
  {
    name: 'Ticket Confirmation',
    filename: 'ticket-confirmation-preview.html',
    template: ticketConfirmationTemplate,
    sampleData: {
      firstName: 'John',
      eventTitle: 'Summer Music Festival 2024',
      eventDate: 'July 15, 2024',
      eventTime: '6:00 PM - 11:00 PM',
      venueName: 'Kampala Serena Hotel',
      venueAddress: 'Kintu Road, Kampala, Uganda',
      ticketCount: 2,
      orderNumber: 'EVT-1234567890',
      totalAmount: '150,000',
      currency: 'UGX',
      qrCodeUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      ticketId: 'TKT-001-2024-001',
      dashboardUrl: 'https://evinceevents.com/dashboard'
    }
  },
  {
    name: 'Welcome Email',
    filename: 'welcome-preview.html',
    template: welcomeTemplate,
    sampleData: {
      firstName: 'Jane',
      dashboardUrl: 'https://evinceevents.com/dashboard'
    }
  },
  {
    name: 'Password Reset',
    filename: 'password-reset-preview.html',
    template: passwordResetTemplate,
    sampleData: {
      firstName: 'Bob',
      resetUrl: 'https://evinceevents.com/reset-password?token=abc123xyz789'
    }
  },
  {
    name: 'Payout Confirmation',
    filename: 'payout-confirmation-preview.html',
    template: payoutConfirmationTemplate,
    sampleData: {
      firstName: 'Alice',
      grossSales: '500,000',
      commission: '17,500',
      processingFees: '14,500',
      amount: '468,000',
      currency: 'UGX',
      reference: 'PAYOUT-123456-2024',
      paymentMethod: 'Mobile Money (MTN Uganda)',
      dashboardUrl: 'https://evinceevents.com/dashboard'
    }
  },
  {
    name: 'Refund Confirmation',
    filename: 'refund-confirmation-preview.html',
    template: refundConfirmationTemplate,
    sampleData: {
      firstName: 'Charlie',
      eventTitle: 'Tech Conference 2024',
      orderNumber: 'EVT-9876543210',
      refundType: 'Full',
      originalAmount: '100,000',
      refundAmount: '100,000',
      currency: 'UGX',
      refundDate: 'January 15, 2024',
      refundReason: 'Event cancelled by organizer',
      supportUrl: 'https://evinceevents.com/support'
    }
  },
  {
    name: 'Subscription Reminder',
    filename: 'subscription-reminder-preview.html',
    template: subscriptionReminderTemplate,
    sampleData: {
      firstName: 'David',
      planName: 'Professional',
      daysUntilExpiry: 7,
      renewalDate: 'February 1, 2024',
      amount: '50,000',
      currency: 'UGX',
      paymentMethod: 'Mobile Money (MTN Uganda)',
      feature1: 'Up to 1,000 tickets per event',
      feature2: 'Advanced analytics and reporting',
      feature3: 'Custom branding options',
      feature4: 'Email marketing tools',
      manageSubscriptionUrl: 'https://evinceevents.com/subscription',
      updatePaymentUrl: 'https://evinceevents.com/payment-method'
    }
  },
  {
    name: 'Subscription Expired',
    filename: 'subscription-expired-preview.html',
    template: subscriptionExpiredTemplate,
    sampleData: {
      firstName: 'Emma',
      planName: 'Professional',
      expiryDate: 'January 20, 2024',
      feature1: 'Up to 1,000 tickets per event',
      feature2: 'Advanced analytics and reporting',
      feature3: 'Custom branding options',
      feature4: 'Email marketing tools',
      renewSubscriptionUrl: 'https://evinceevents.com/subscription/renew'
    }
  },
  {
    name: 'Admin Payout Failed',
    filename: 'admin-payout-failed-preview.html',
    template: adminPayoutFailedTemplate,
    sampleData: {
      payoutId: 'PAYOUT-789012-2024',
      organizerId: 'ORG-456789',
      amount: '350,000',
      currency: 'UGX',
      attempts: 3,
      error: 'Insufficient funds in merchant account. Please top up the Flutterwave account.',
      adminDashboardUrl: 'https://evinceevents.com/admin/payouts'
    }
  }
];

function renderTemplate(template: EmailTemplate, data: Record<string, any>): string {
  let html = template.html;
  
  Object.keys(data).forEach(key => {
    const placeholder = new RegExp(`{{${key}}}`, 'g');
    html = html.replace(placeholder, String(data[key]));
  });
  
  return html;
}

// Create previews directory
const previewsDir = path.join(process.cwd(), 'email-previews');
if (!fs.existsSync(previewsDir)) {
  fs.mkdirSync(previewsDir, { recursive: true });
}

// Generate index page
let indexHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Evince Events - Email Template Previews</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      max-width: 1200px;
      margin: 0 auto;
      padding: 40px 20px;
      background-color: #f9fafb;
    }
    h1 {
      color: #111827;
      margin-bottom: 10px;
    }
    .subtitle {
      color: #6b7280;
      margin-bottom: 40px;
    }
    .template-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 20px;
      margin-top: 30px;
    }
    .template-card {
      background: white;
      border-radius: 8px;
      padding: 20px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      transition: transform 0.2s;
    }
    .template-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    }
    .template-card h3 {
      color: #111827;
      margin: 0 0 10px 0;
    }
    .template-card a {
      display: inline-block;
      background: linear-gradient(135deg, #ea580c 0%, #dc2626 100%);
      color: white;
      text-decoration: none;
      padding: 10px 20px;
      border-radius: 6px;
      margin-top: 10px;
      font-weight: bold;
    }
    .template-card a:hover {
      opacity: 0.9;
    }
    .info-box {
      background: #eff6ff;
      border-left: 4px solid #3b82f6;
      padding: 15px;
      margin-bottom: 30px;
      border-radius: 4px;
    }
  </style>
</head>
<body>
  <h1>📧 Evince Events Email Templates</h1>
  <p class="subtitle">Preview all email templates with sample data</p>
  
  <div class="info-box">
    <strong>Testing Instructions:</strong>
    <ul>
      <li>Click on any template to view the full preview</li>
      <li>Test responsiveness by resizing your browser window</li>
      <li>Check colors, fonts, and layout consistency</li>
      <li>Verify all links and buttons are properly styled</li>
    </ul>
  </div>
  
  <div class="template-grid">
`;

// Generate preview files
console.log('🎨 Generating email template previews...\n');

previews.forEach(preview => {
  const rendered = renderTemplate(preview.template, preview.sampleData);
  const filepath = path.join(previewsDir, preview.filename);
  
  fs.writeFileSync(filepath, rendered);
  console.log(`✅ Generated: ${preview.filename}`);
  
  // Add to index
  indexHtml += `
    <div class="template-card">
      <h3>${preview.name}</h3>
      <a href="${preview.filename}" target="_blank">View Preview →</a>
    </div>
  `;
});

indexHtml += `
  </div>
  
  <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e7eb; text-align: center; color: #6b7280;">
    <p>© 2024 Evince Events. Made with ♥ in Uganda for the world.</p>
  </div>
</body>
</html>
`;

// Write index file
fs.writeFileSync(path.join(previewsDir, 'index.html'), indexHtml);
console.log('\n✅ Generated: index.html');

console.log('\n🎉 All previews generated successfully!');
console.log(`\n📂 Preview files location: ${previewsDir}`);
console.log(`\n🌐 Open index.html in your browser to view all templates:`);
console.log(`   file://${path.join(previewsDir, 'index.html')}`);
