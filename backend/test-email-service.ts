/**
 * Manual test script for EmailService
 * Run with: npx ts-node test-email-service.ts
 */

import dotenv from 'dotenv';
import { EmailService } from './src/services/EmailService';

// Load environment variables
dotenv.config();

async function testEmailService() {
  console.log('Testing EmailService...\n');

  const emailService = new EmailService();

  // Test 1: Send welcome email
  console.log('Test 1: Sending welcome email...');
  const welcomeResult = await emailService.sendEmail({
    to: process.env.TEST_EMAIL || 'test@example.com',
    subject: 'Welcome to Evince Events',
    template: 'welcome',
    data: {
      firstName: 'John',
      dashboardUrl: 'https://evinceevents.com/dashboard'
    }
  });
  console.log('Welcome email result:', welcomeResult);
  console.log('');

  // Test 2: Send password reset email
  console.log('Test 2: Sending password reset email...');
  const resetResult = await emailService.sendEmail({
    to: process.env.TEST_EMAIL || 'test@example.com',
    subject: 'Password Reset Request',
    template: 'password-reset',
    data: {
      firstName: 'John',
      resetUrl: 'https://evinceevents.com/reset-password?token=abc123'
    }
  });
  console.log('Password reset email result:', resetResult);
  console.log('');

  // Test 3: Send ticket confirmation email
  console.log('Test 3: Sending ticket confirmation email...');
  const ticketResult = await emailService.sendEmail({
    to: process.env.TEST_EMAIL || 'test@example.com',
    subject: 'Ticket Confirmation - Music Festival',
    template: 'ticket-confirmation',
    data: {
      firstName: 'John',
      eventTitle: 'Music Festival 2024',
      eventDate: 'December 31, 2024',
      eventTime: '8:00 PM',
      venueName: 'Kampala Serena Hotel',
      venueAddress: 'Kintu Road, Kampala',
      ticketCount: '2',
      orderNumber: 'EVT-123456',
      totalAmount: '100,000',
      dashboardUrl: 'https://evinceevents.com/dashboard'
    }
  });
  console.log('Ticket confirmation email result:', ticketResult);
  console.log('');

  // Test 4: Send payout confirmation email
  console.log('Test 4: Sending payout confirmation email...');
  const payoutResult = await emailService.sendEmail({
    to: process.env.TEST_EMAIL || 'test@example.com',
    subject: 'Payout Processed Successfully',
    template: 'payout-confirmation',
    data: {
      firstName: 'John',
      amount: '93,600',
      currency: 'UGX',
      reference: 'PAYOUT-123456',
      paymentMethod: 'Mobile Money (MTN)',
      grossSales: '100,000',
      commission: '3,500',
      processingFees: '2,900',
      dashboardUrl: 'https://evinceevents.com/dashboard'
    }
  });
  console.log('Payout confirmation email result:', payoutResult);
  console.log('');

  // Test 5: Test with invalid template (should fail)
  console.log('Test 5: Testing with invalid template...');
  const invalidResult = await emailService.sendEmail({
    to: process.env.TEST_EMAIL || 'test@example.com',
    subject: 'Test Invalid Template',
    template: 'non-existent-template',
    data: {
      firstName: 'John'
    }
  });
  console.log('Invalid template result:', invalidResult);
  console.log('');

  console.log('All tests completed!');
}

// Run tests
testEmailService().catch(error => {
  console.error('Test failed:', error);
  process.exit(1);
});
