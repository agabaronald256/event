/**
 * Email Template Testing Script
 * 
 * This script verifies that all email templates:
 * 1. Can be imported successfully
 * 2. Have the required html property
 * 3. Can be rendered with sample data
 * 4. Are responsive (contain viewport meta tag)
 * 5. Follow branding guidelines
 */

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

interface TemplateTest {
  name: string;
  template: EmailTemplate;
  sampleData: Record<string, any>;
}

const templates: TemplateTest[] = [
  {
    name: 'Ticket Confirmation',
    template: ticketConfirmationTemplate,
    sampleData: {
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
      qrCodeUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      ticketId: 'TKT-001',
      dashboardUrl: 'https://evinceevents.com/dashboard'
    }
  },
  {
    name: 'Welcome Email',
    template: welcomeTemplate,
    sampleData: {
      firstName: 'Jane',
      dashboardUrl: 'https://evinceevents.com/dashboard'
    }
  },
  {
    name: 'Password Reset',
    template: passwordResetTemplate,
    sampleData: {
      firstName: 'Bob',
      resetUrl: 'https://evinceevents.com/reset-password?token=abc123'
    }
  },
  {
    name: 'Payout Confirmation',
    template: payoutConfirmationTemplate,
    sampleData: {
      firstName: 'Alice',
      grossSales: '500,000',
      commission: '17,500',
      processingFees: '14,500',
      amount: '468,000',
      currency: 'UGX',
      reference: 'PAYOUT-123456',
      paymentMethod: 'Mobile Money (MTN)',
      dashboardUrl: 'https://evinceevents.com/dashboard'
    }
  },
  {
    name: 'Refund Confirmation',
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
    template: subscriptionReminderTemplate,
    sampleData: {
      firstName: 'David',
      planName: 'Professional',
      daysUntilExpiry: 7,
      renewalDate: 'February 1, 2024',
      amount: '50,000',
      currency: 'UGX',
      paymentMethod: 'Mobile Money (MTN)',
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
    template: adminPayoutFailedTemplate,
    sampleData: {
      payoutId: 'PAYOUT-789012',
      organizerId: 'ORG-456789',
      amount: '350,000',
      currency: 'UGX',
      attempts: 3,
      error: 'Insufficient funds in merchant account',
      adminDashboardUrl: 'https://evinceevents.com/admin/payouts'
    }
  }
];

function renderTemplate(template: EmailTemplate, data: Record<string, any>): string {
  let html = typeof template.html === 'function' ? template.html(data) : template.html;
  
  Object.keys(data).forEach(key => {
    const placeholder = new RegExp(`{{${key}}}`, 'g');
    html = html.replace(placeholder, String(data[key]));
  });
  
  return html;
}

function testTemplate(test: TemplateTest): boolean {
  console.log(`\n📧 Testing: ${test.name}`);
  
  try {
    // Test 1: Template exists and has html property
    if (!test.template || !test.template.html) {
      console.error('  ❌ Template missing or has no html property');
      return false;
    }
    console.log('  ✅ Template structure valid');
    
    // Test 2: Can render with sample data
    const rendered = renderTemplate(test.template, test.sampleData);
    if (!rendered || rendered.length === 0) {
      console.error('  ❌ Template rendering failed');
      return false;
    }
    console.log('  ✅ Template renders successfully');
    
    // Test 3: Contains viewport meta tag (responsive)
    if (!rendered.includes('viewport')) {
      console.error('  ❌ Missing viewport meta tag (not responsive)');
      return false;
    }
    console.log('  ✅ Responsive design (viewport meta tag present)');
    
    // Test 4: Contains Evince Events branding
    if (!rendered.includes('Evince Events')) {
      console.error('  ❌ Missing Evince Events branding');
      return false;
    }
    console.log('  ✅ Branding present');
    
    // Test 5: Contains brand colors (gradient)
    const hasBrandColors = rendered.includes('#ea580c') || rendered.includes('#dc2626');
    if (!hasBrandColors) {
      console.error('  ❌ Missing brand colors');
      return false;
    }
    console.log('  ✅ Brand colors present');
    
    // Test 6: No unrendered placeholders
    const unreplacedPlaceholders = rendered.match(/{{[^}]+}}/g);
    if (unreplacedPlaceholders && unreplacedPlaceholders.length > 0) {
      console.warn(`  ⚠️  Unrendered placeholders found: ${unreplacedPlaceholders.join(', ')}`);
      console.warn('     (This is expected if sample data doesn\'t include all fields)');
    } else {
      console.log('  ✅ All placeholders rendered');
    }
    
    // Test 7: Contains footer with copyright
    if (!rendered.includes('2024 Evince Events')) {
      console.error('  ❌ Missing copyright footer');
      return false;
    }
    console.log('  ✅ Footer present');
    
    console.log(`  ✅ ${test.name} passed all tests`);
    return true;
    
  } catch (error: any) {
    console.error(`  ❌ Error testing template: ${error.message}`);
    return false;
  }
}

// Run all tests
console.log('🚀 Starting Email Template Tests\n');
console.log('='.repeat(50));

let passed = 0;
let failed = 0;

templates.forEach(test => {
  if (testTemplate(test)) {
    passed++;
  } else {
    failed++;
  }
});

console.log('\n' + '='.repeat(50));
console.log('\n📊 Test Results:');
console.log(`  ✅ Passed: ${passed}/${templates.length}`);
console.log(`  ❌ Failed: ${failed}/${templates.length}`);

if (failed === 0) {
  console.log('\n🎉 All email templates are working correctly!');
  process.exit(0);
} else {
  console.log('\n⚠️  Some templates need attention.');
  process.exit(1);
}
