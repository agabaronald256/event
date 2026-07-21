/**
 * Test script for Commission Reporting Service with Sample Data
 * 
 * This script creates sample escrow transactions and generates reports
 * to demonstrate the full functionality of the commission reporting system.
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { CommissionReportingService } from './src/services/CommissionReportingService';
import {
  EscrowTransaction,
  Order,
  Payout,
  User,
  Event
} from './src/models';

dotenv.config();

async function createSampleData() {
  console.log('📝 Creating sample data...');

  // Find or create a test user
  let testUser = await User.findOne({ email: 'test-organizer@example.com' });
  if (!testUser) {
    testUser = await User.create({
      firstName: 'Test',
      lastName: 'Organizer',
      email: 'test-organizer@example.com',
      password: 'hashedpassword',
      role: 'agency',
      agencyDetails: {
        agencyName: 'Test Agency',
        subscriptionPlan: 'basic', // Starter plan - 3.5% commission
        subscriptionExpiry: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
      }
    });
  }

  // Find or create a test event
  let testEvent = await Event.findOne({ title: 'Test Commission Event' });
  if (!testEvent) {
    testEvent = await Event.create({
      title: 'Test Commission Event',
      description: 'Event for testing commission reporting',
      date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      time: '18:00',
      venue: {
        name: 'Test Venue',
        address: '123 Test St',
        city: 'Kampala',
        country: 'Uganda'
      },
      organizer: testUser._id,
      ticketTypes: [
        {
          name: 'General Admission',
          price: 50000,
          quantity: 100,
          sold: 0,
          description: 'General admission ticket'
        }
      ],
      category: 'Music',
      status: 'approved'
    });
  }

  // Create sample orders
  const orders = [];
  for (let i = 0; i < 5; i++) {
    const order = await Order.create({
      event: testEvent._id,
      user: testUser._id,
      customerInfo: {
        firstName: `Customer${i}`,
        lastName: 'Test',
        email: `customer${i}@example.com`,
        phone: `+256700000${i}`
      },
      tickets: [
        {
          ticketType: 'General Admission',
          quantity: 2,
          price: 50000,
          name: 'General Admission'
        }
      ],
      subtotal: 100000,
      fees: 5000,
      total: 105000,
      currency: 'UGX',
      paymentMethod: 'mobile_money',
      paymentStatus: 'completed',
      paymentGateway: 'flutterwave',
      status: 'confirmed',
      orderNumber: `TEST-ORDER-${i}`
    });
    orders.push(order);
  }

  // Create sample escrow transactions with different commission rates
  const commissionRates = [
    { rate: 0.035, plan: 'Starter' },
    { rate: 0.029, plan: 'Professional' },
    { rate: 0.025, plan: 'Enterprise' }
  ];

  for (let i = 0; i < orders.length; i++) {
    const order = orders[i];
    const rateInfo = commissionRates[i % 3];
    const grossAmount = order.total;
    const platformCommission = Math.round(grossAmount * rateInfo.rate);
    const paymentProcessingFee = order.fees;
    const netAmount = grossAmount - platformCommission - paymentProcessingFee;

    await EscrowTransaction.create({
      order: order._id,
      event: testEvent._id,
      organizer: testUser._id,
      grossAmount,
      platformCommission,
      platformCommissionRate: rateInfo.rate,
      paymentProcessingFee,
      netAmount,
      currency: 'UGX',
      status: 'held',
      heldAt: new Date(),
      eventDate: testEvent.date
    });
  }

  // Create a sample payout
  await Payout.create({
    organizer: testUser._id,
    event: testEvent._id,
    escrowTransactions: [],
    grossAmount: 100000,
    totalCommission: 3500,
    totalProcessingFees: 5000,
    netAmount: 91500,
    currency: 'UGX',
    paymentMethod: 'mobile_money',
    paymentDetails: {
      phoneNumber: '+256700000000',
      provider: 'MTN'
    },
    status: 'completed',
    attempts: 1,
    completedAt: new Date()
  });

  console.log('✅ Sample data created successfully\n');
}

async function testCommissionReportingWithData() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/evince-events');
    console.log('✅ Connected to MongoDB\n');

    // Create sample data
    await createSampleData();

    const service = new CommissionReportingService();

    // Test 1: Get Platform Financial Summary
    console.log('📊 Test 1: Getting Platform Financial Summary...');
    const summary = await service.getPlatformFinancialSummary();
    console.log('Platform Financial Summary:');
    console.log(`  Total Platform Revenue: ${summary.totalPlatformRevenue.toLocaleString()} UGX`);
    console.log(`  Total Gross Sales: ${summary.totalGrossSales.toLocaleString()} UGX`);
    console.log(`  Current Escrow Balance: ${summary.currentEscrowBalance.toLocaleString()} UGX`);
    console.log(`  Pending Payouts: ${summary.pendingPayouts.toLocaleString()} UGX`);
    console.log(`  Average Commission Rate: ${(summary.averageCommissionRate * 100).toFixed(2)}%\n`);

    // Test 2: Generate Commission Report for Last 30 Days
    console.log('📈 Test 2: Generating Commission Report for Last 30 Days...');
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 30);

    const adminUser = await User.findOne();
    if (!adminUser) {
      console.log('❌ No users found in database.');
      return;
    }

    const report = await service.generateCommissionReport(
      startDate,
      endDate,
      adminUser._id.toString()
    );

    console.log('Commission Report Generated:');
    console.log(`  Report ID: ${report._id}`);
    console.log(`  Period: ${report.period.start.toLocaleDateString()} - ${report.period.end.toLocaleDateString()}`);
    console.log(`  Total Gross Sales: ${report.totalGrossSales.toLocaleString()} UGX`);
    console.log(`  Total Commission: ${report.totalCommission.toLocaleString()} UGX`);
    console.log(`  Total Payouts: ${report.totalPayouts.toLocaleString()} UGX`);
    console.log(`  Total Refunds: ${report.totalRefunds.toLocaleString()} UGX`);
    console.log(`  Total Escrow Balance: ${report.totalEscrowBalance.toLocaleString()} UGX`);
    console.log(`  Total Processing Fees: ${report.totalProcessingFees.toLocaleString()} UGX`);
    console.log(`  Transaction Count: ${report.transactionCount}`);
    console.log(`  Organizer Count: ${report.organizerCount}`);
    console.log('  Commission by Plan:');
    console.log(`    Starter (3.5%): ${report.commissionByPlan.starter.toLocaleString()} UGX`);
    console.log(`    Professional (2.9%): ${report.commissionByPlan.professional.toLocaleString()} UGX`);
    console.log(`    Enterprise (2.5%): ${report.commissionByPlan.enterprise.toLocaleString()} UGX`);
    console.log('  Commission by Gateway:');
    console.log(`    Flutterwave: ${report.commissionByGateway.flutterwave.toLocaleString()} UGX\n`);

    // Verify commission calculations
    console.log('🔍 Verifying Commission Calculations...');
    const totalCommissionByPlan = 
      report.commissionByPlan.starter + 
      report.commissionByPlan.professional + 
      report.commissionByPlan.enterprise;
    console.log(`  Sum of plan commissions: ${totalCommissionByPlan.toLocaleString()} UGX`);
    console.log(`  Total commission: ${report.totalCommission.toLocaleString()} UGX`);
    console.log(`  Match: ${totalCommissionByPlan === report.totalCommission ? '✅' : '❌'}\n`);

    console.log('✅ All tests completed successfully!');

  } catch (error) {
    console.error('❌ Error during testing:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\n🔌 Disconnected from MongoDB');
  }
}

// Run the test
testCommissionReportingWithData();
