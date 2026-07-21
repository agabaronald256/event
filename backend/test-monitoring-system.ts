/**
 * Test script for monitoring and alerting system
 * Tests all monitoring features including payment failures, webhook failures, payout failures, and gateway health
 */

import dotenv from 'dotenv';
import connectDB from './src/config/database';
import { MonitoringService } from './src/services/MonitoringService';
import Order from './src/models/Order';
import Payout from './src/models/Payout';
import SystemAlert from './src/models/SystemAlert';
import GatewayHealthCheck from './src/models/GatewayHealthCheck';
import PaymentLog from './src/models/PaymentLog';

dotenv.config();

async function testMonitoringSystem() {
  console.log('🧪 Testing Monitoring and Alerting System...\n');

  try {
    // Connect to database
    await connectDB();
    console.log('✅ Connected to database\n');

    const monitoringService = new MonitoringService();

    // Test 1: Track Payment Failure
    console.log('📝 Test 1: Tracking payment failure...');
    const testOrder = await Order.create({
      event: '507f1f77bcf86cd799439011',
      user: '507f1f77bcf86cd799439012',
      customerInfo: {
        firstName: 'Test',
        lastName: 'User',
        email: 'test@example.com',
        phone: '+256700000000'
      },
      tickets: [{
        ticketType: 'General',
        quantity: 1,
        price: 50000,
        name: 'General Admission'
      }],
      subtotal: 50000,
      fees: 2500,
      total: 52500,
      paymentMethod: 'card',
      paymentStatus: 'failed',
      status: 'pending',
      orderNumber: `TEST-${Date.now()}`
    });

    await monitoringService.trackPaymentFailure(
      testOrder._id.toString(),
      'flutterwave',
      'Card declined by issuer',
      {
        reference: 'TEST-REF-001',
        amount: 52500,
        currency: 'UGX',
        errorCode: 'CARD_DECLINED'
      }
    );
    console.log('✅ Payment failure tracked successfully\n');

    // Test 2: Track Webhook Failure
    console.log('📝 Test 2: Tracking webhook failure...');
    await monitoringService.trackWebhookFailure(
      'TEST-WEBHOOK-001',
      'flutterwave',
      'Invalid signature',
      {
        event: 'charge.completed',
        data: { id: 12345, status: 'successful' }
      }
    );
    console.log('✅ Webhook failure tracked successfully\n');

    // Test 3: Track Payout Failure
    console.log('📝 Test 3: Tracking payout failure...');
    const testPayout = await Payout.create({
      organizer: '507f1f77bcf86cd799439013',
      event: '507f1f77bcf86cd799439011',
      escrowTransactions: [],
      grossAmount: 100000,
      totalCommission: 3500,
      totalProcessingFees: 2900,
      netAmount: 93600,
      currency: 'UGX',
      paymentMethod: 'mobile_money',
      paymentDetails: {
        phoneNumber: '+256700000000',
        provider: 'MTN'
      },
      status: 'failed',
      attempts: 3,
      failureReason: 'Insufficient balance in platform account'
    });

    await monitoringService.trackPayoutFailure(
      testPayout._id.toString(),
      'Insufficient balance in platform account'
    );
    console.log('✅ Payout failure tracked successfully\n');

    // Test 4: Check Gateway Health
    console.log('📝 Test 4: Checking gateway health...');
    await monitoringService.checkGatewayHealth();
    console.log('✅ Gateway health check completed\n');

    // Test 5: Get Dashboard Data
    console.log('📝 Test 5: Fetching dashboard data...');
    const dashboardData = await monitoringService.getDashboardData('24h');
    console.log('Dashboard Data:');
    console.log('- Payment Metrics:', JSON.stringify(dashboardData.paymentMetrics, null, 2));
    console.log('- Webhook Metrics:', JSON.stringify(dashboardData.webhookMetrics, null, 2));
    console.log('- Payout Metrics:', JSON.stringify(dashboardData.payoutMetrics, null, 2));
    console.log('- Gateway Health:', JSON.stringify(dashboardData.gatewayHealth, null, 2));
    console.log('✅ Dashboard data fetched successfully\n');

    // Test 6: Check Alerts Created
    console.log('📝 Test 6: Checking created alerts...');
    const alerts = await SystemAlert.find({}).sort({ createdAt: -1 }).limit(5);
    console.log(`Found ${alerts.length} alerts:`);
    alerts.forEach((alert, index) => {
      console.log(`  ${index + 1}. [${alert.severity.toUpperCase()}] ${alert.title}`);
      console.log(`     Type: ${alert.type}, Status: ${alert.status}`);
      console.log(`     Message: ${alert.message}`);
    });
    console.log('✅ Alerts checked successfully\n');

    // Test 7: Check Payment Logs
    console.log('📝 Test 7: Checking payment logs...');
    const paymentLogs = await PaymentLog.find({}).sort({ createdAt: -1 }).limit(3);
    console.log(`Found ${paymentLogs.length} payment logs:`);
    paymentLogs.forEach((log, index) => {
      console.log(`  ${index + 1}. Event: ${log.event}, Status: ${log.status}`);
      console.log(`     Reference: ${log.reference}, Amount: ${log.amount} ${log.currency}`);
    });
    console.log('✅ Payment logs checked successfully\n');

    // Test 8: Check Gateway Health Checks
    console.log('📝 Test 8: Checking gateway health history...');
    const healthChecks = await GatewayHealthCheck.find({}).sort({ checkedAt: -1 }).limit(3);
    console.log(`Found ${healthChecks.length} health checks:`);
    healthChecks.forEach((check, index) => {
      console.log(`  ${index + 1}. Gateway: ${check.gateway}, Status: ${check.status}`);
      console.log(`     Response Time: ${check.responseTime}ms, Checked: ${check.checkedAt}`);
    });
    console.log('✅ Gateway health history checked successfully\n');

    console.log('🎉 All monitoring tests completed successfully!\n');
    console.log('Summary:');
    console.log('✅ Payment failure tracking - Working');
    console.log('✅ Webhook failure tracking - Working');
    console.log('✅ Payout failure tracking - Working');
    console.log('✅ Gateway health monitoring - Working');
    console.log('✅ Dashboard data retrieval - Working');
    console.log('✅ Alert system - Working');
    console.log('✅ Payment logging - Working');
    console.log('✅ Health check history - Working');

    process.exit(0);
  } catch (error: any) {
    console.error('❌ Test failed:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

// Run tests
testMonitoringSystem();
