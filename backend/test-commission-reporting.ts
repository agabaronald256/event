/**
 * Test script for Commission Reporting Service
 * 
 * This script tests the commission reporting functionality
 * by creating sample data and generating reports.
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

async function testCommissionReporting() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/evince-events');
    console.log('✅ Connected to MongoDB\n');

    const service = new CommissionReportingService();

    // Test 1: Get Platform Financial Summary
    console.log('📊 Test 1: Getting Platform Financial Summary...');
    const summary = await service.getPlatformFinancialSummary();
    console.log('Platform Financial Summary:');
    console.log(`  Total Platform Revenue: ${summary.totalPlatformRevenue.toFixed(2)} UGX`);
    console.log(`  Total Gross Sales: ${summary.totalGrossSales.toFixed(2)} UGX`);
    console.log(`  Current Escrow Balance: ${summary.currentEscrowBalance.toFixed(2)} UGX`);
    console.log(`  Pending Payouts: ${summary.pendingPayouts.toFixed(2)} UGX`);
    console.log(`  Average Commission Rate: ${(summary.averageCommissionRate * 100).toFixed(2)}%\n`);

    // Test 2: Generate Commission Report for Last 30 Days
    console.log('📈 Test 2: Generating Commission Report for Last 30 Days...');
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 30);

    // Find an admin user or use a test user ID
    let adminUser = await User.findOne({ role: 'admin' });
    if (!adminUser) {
      console.log('⚠️  No admin user found, using first user...');
      adminUser = await User.findOne();
    }

    if (!adminUser) {
      console.log('❌ No users found in database. Please create a user first.');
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
    console.log(`  Total Gross Sales: ${report.totalGrossSales.toFixed(2)} UGX`);
    console.log(`  Total Commission: ${report.totalCommission.toFixed(2)} UGX`);
    console.log(`  Total Payouts: ${report.totalPayouts.toFixed(2)} UGX`);
    console.log(`  Total Refunds: ${report.totalRefunds.toFixed(2)} UGX`);
    console.log(`  Total Escrow Balance: ${report.totalEscrowBalance.toFixed(2)} UGX`);
    console.log(`  Total Processing Fees: ${report.totalProcessingFees.toFixed(2)} UGX`);
    console.log(`  Transaction Count: ${report.transactionCount}`);
    console.log(`  Organizer Count: ${report.organizerCount}`);
    console.log('  Commission by Plan:');
    console.log(`    Starter (3.5%): ${report.commissionByPlan.starter.toFixed(2)} UGX`);
    console.log(`    Professional (2.9%): ${report.commissionByPlan.professional.toFixed(2)} UGX`);
    console.log(`    Enterprise (2.5%): ${report.commissionByPlan.enterprise.toFixed(2)} UGX`);
    console.log('  Commission by Gateway:');
    console.log(`    Flutterwave: ${report.commissionByGateway.flutterwave.toFixed(2)} UGX\n`);

    // Test 3: Get Commission Breakdown by Plan
    console.log('📊 Test 3: Getting Commission Breakdown by Plan...');
    const planBreakdown = await service.getCommissionBreakdownByPlan(startDate, endDate);
    console.log('Commission Breakdown by Plan:');
    console.log(`  Starter: ${planBreakdown.starter.toFixed(2)} UGX`);
    console.log(`  Professional: ${planBreakdown.professional.toFixed(2)} UGX`);
    console.log(`  Enterprise: ${planBreakdown.enterprise.toFixed(2)} UGX\n`);

    // Test 4: Get Commission Breakdown by Gateway
    console.log('💳 Test 4: Getting Commission Breakdown by Gateway...');
    const gatewayBreakdown = await service.getCommissionBreakdownByGateway(startDate, endDate);
    console.log('Commission Breakdown by Gateway:');
    console.log(`  Flutterwave: ${gatewayBreakdown.flutterwave.toFixed(2)} UGX\n`);

    // Test 5: Get All Commission Reports
    console.log('📋 Test 5: Getting All Commission Reports...');
    const reports = await service.getCommissionReports();
    console.log(`Found ${reports.length} commission report(s)`);
    if (reports.length > 0) {
      console.log('Most Recent Reports:');
      reports.slice(0, 3).forEach((r, i) => {
        console.log(`  ${i + 1}. ${r.period.start.toLocaleDateString()} - ${r.period.end.toLocaleDateString()}`);
        console.log(`     Commission: ${r.totalCommission.toFixed(2)} UGX, Transactions: ${r.transactionCount}`);
      });
    }
    console.log();

    // Test 6: Get Specific Report by ID
    if (reports.length > 0) {
      console.log('🔍 Test 6: Getting Specific Report by ID...');
      const specificReport = await service.getCommissionReportById(reports[0]._id.toString());
      if (specificReport) {
        console.log(`Retrieved Report: ${specificReport._id}`);
        console.log(`  Generated At: ${specificReport.generatedAt.toLocaleString()}`);
        console.log(`  Generated By: ${(specificReport.generatedBy as any)?.email || 'Unknown'}\n`);
      }
    }

    // Display some statistics about existing data
    console.log('📊 Database Statistics:');
    const escrowCount = await EscrowTransaction.countDocuments();
    const orderCount = await Order.countDocuments();
    const payoutCount = await Payout.countDocuments();
    console.log(`  Escrow Transactions: ${escrowCount}`);
    console.log(`  Orders: ${orderCount}`);
    console.log(`  Payouts: ${payoutCount}\n`);

    console.log('✅ All tests completed successfully!');

  } catch (error) {
    console.error('❌ Error during testing:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\n🔌 Disconnected from MongoDB');
  }
}

// Run the test
testCommissionReporting();
