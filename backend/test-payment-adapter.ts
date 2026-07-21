/**
 * Manual test script for Payment Adapter
 * This script tests the Flutterwave payment adapter implementation
 * 
 * Run with: npx ts-node test-payment-adapter.ts
 */

import dotenv from 'dotenv';
import { FlutterwaveAdapter } from './src/payments/flutterwaveAdapter';
import { PaymentInitParams, PayoutParams } from './src/payments/types';

// Load environment variables
dotenv.config();

async function testPaymentAdapter() {
  console.log('=== Testing Flutterwave Payment Adapter ===\n');

  // Initialize adapter
  const adapter = new FlutterwaveAdapter(
    process.env.FLUTTERWAVE_SECRET_KEY || '',
    process.env.FLUTTERWAVE_WEBHOOK_SECRET || '',
    process.env.FLUTTERWAVE_PUBLIC_KEY || '',
    (process.env.FLUTTERWAVE_MODE as 'test' | 'live') || 'test'
  );

  console.log('✓ Adapter initialized\n');

  // Test 1: Payment Initiation
  console.log('Test 1: Payment Initiation');
  console.log('----------------------------');
  try {
    const initParams: PaymentInitParams = {
      reference: `TEST-${Date.now()}`,
      amount: 50000,
      currency: 'UGX',
      redirectUrl: 'http://localhost:3000/payment/callback',
      customer: {
        email: 'test@example.com',
        name: 'Test User',
        phonenumber: '+256700000000'
      },
      meta: {
        eventId: 'test-event-123',
        ticketType: 'VIP',
        quantity: 2
      },
      title: 'Evince Events Test',
      description: 'Test ticket purchase'
    };

    const initResult = await adapter.initiate(initParams);
    console.log('✓ Payment initiated successfully');
    console.log('  Payment URL:', initResult.paymentUrl);
    console.log('  Reference:', initResult.reference);
    console.log();
  } catch (error: any) {
    console.error('✗ Payment initiation failed:', error.message);
    console.log();
  }

  // Test 2: Refund (will fail without a real transaction ID)
  console.log('Test 2: Refund Method');
  console.log('----------------------------');
  try {
    const refundResult = await adapter.refund('test-transaction-id', 10000);
    console.log('✓ Refund method executed');
    console.log('  Success:', refundResult.success);
    console.log();
  } catch (error: any) {
    console.log('✓ Refund method executed (expected to fail with test ID)');
    console.log('  Error:', error.message);
    console.log();
  }

  // Test 3: Transfer/Payout
  console.log('Test 3: Transfer/Payout Initiation');
  console.log('----------------------------');
  try {
    const payoutParams: PayoutParams = {
      reference: `PAYOUT-TEST-${Date.now()}`,
      amount: 45000,
      currency: 'UGX',
      accountBank: 'MPS', // MTN Mobile Money
      accountNumber: '256700000000',
      narration: 'Test payout from Evince Events',
      beneficiaryName: 'Test Organizer',
      meta: {
        eventId: 'test-event-123',
        organizerId: 'test-organizer-456'
      }
    };

    const payoutResult = await adapter.transfer(payoutParams);
    console.log('✓ Transfer method executed');
    console.log('  Success:', payoutResult.success);
    if (payoutResult.success) {
      console.log('  Transfer ID:', payoutResult.transferId);
      console.log('  Status:', payoutResult.status);
    } else {
      console.log('  Error:', payoutResult.error);
    }
    console.log();
  } catch (error: any) {
    console.error('✗ Transfer failed:', error.message);
    console.log();
  }

  // Test 4: Get Banks
  console.log('Test 4: Get Banks/Mobile Money Providers');
  console.log('----------------------------');
  try {
    const banks = await adapter.getBanks('UG'); // Uganda
    console.log('✓ Banks retrieved successfully');
    console.log(`  Found ${banks.length} banks/providers`);
    if (banks.length > 0) {
      console.log('  Sample providers:');
      banks.slice(0, 5).forEach(bank => {
        console.log(`    - ${bank.name} (${bank.code})`);
      });
    }
    console.log();
  } catch (error: any) {
    console.error('✗ Get banks failed:', error.message);
    console.log();
  }

  console.log('=== Test Complete ===');
  console.log('\nNote: Some tests may fail if Flutterwave credentials are not configured');
  console.log('or if running in test mode with invalid test data.');
}

// Run tests
testPaymentAdapter().catch(console.error);
