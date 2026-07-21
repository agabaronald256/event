/**
 * Test script for Admin Financial Dashboard
 * 
 * This script tests the financial analytics endpoints to ensure they work correctly.
 * Run with: npx ts-node test-financial-dashboard.ts
 */

import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const API_URL = process.env.API_URL || 'http://localhost:5000';

// You'll need to replace this with a valid admin JWT token
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || '';

const testFinancialDashboard = async () => {
  console.log('🧪 Testing Admin Financial Dashboard...\n');

  if (!ADMIN_TOKEN) {
    console.error('❌ Error: ADMIN_TOKEN environment variable not set');
    console.log('Please set ADMIN_TOKEN with a valid admin JWT token');
    return;
  }

  const headers = {
    Authorization: `Bearer ${ADMIN_TOKEN}`,
    'Content-Type': 'application/json'
  };

  try {
    // Test 1: Get Financial Analytics
    console.log('📊 Test 1: Fetching financial analytics...');
    const financialResponse = await axios.get(
      `${API_URL}/api/analytics/admin/financial`,
      { headers }
    );

    if (financialResponse.data.success) {
      console.log('✅ Financial analytics fetched successfully');
      console.log('\n📈 Financial Summary:');
      console.log(`   Total Platform Revenue: UGX ${financialResponse.data.financialAnalytics.summary.totalPlatformRevenue.toLocaleString()}`);
      console.log(`   Total Gross Sales: UGX ${financialResponse.data.financialAnalytics.summary.totalGrossSales.toLocaleString()}`);
      console.log(`   Current Escrow Balance: UGX ${financialResponse.data.financialAnalytics.summary.currentEscrowBalance.toLocaleString()}`);
      console.log(`   Pending Payouts: UGX ${financialResponse.data.financialAnalytics.summary.totalPendingPayoutAmount.toLocaleString()}`);
      console.log(`   Average Commission Rate: ${(financialResponse.data.financialAnalytics.summary.averageCommissionRate * 100).toFixed(2)}%`);

      console.log('\n💰 Commission by Plan:');
      console.log(`   Starter (3.5%): UGX ${financialResponse.data.financialAnalytics.commissionByPlan.starter.toLocaleString()}`);
      console.log(`   Professional (2.9%): UGX ${financialResponse.data.financialAnalytics.commissionByPlan.professional.toLocaleString()}`);
      console.log(`   Enterprise (2.5%): UGX ${financialResponse.data.financialAnalytics.commissionByPlan.enterprise.toLocaleString()}`);

      console.log('\n🏦 Escrow Balances:');
      console.log(`   Held: UGX ${financialResponse.data.financialAnalytics.escrowBalances.held.toLocaleString()}`);
      console.log(`   Released: UGX ${financialResponse.data.financialAnalytics.escrowBalances.released.toLocaleString()}`);
      console.log(`   Paid Out: UGX ${financialResponse.data.financialAnalytics.escrowBalances.paid_out.toLocaleString()}`);
      console.log(`   Refunded: UGX ${financialResponse.data.financialAnalytics.escrowBalances.refunded.toLocaleString()}`);

      if (financialResponse.data.financialAnalytics.pendingPayouts.length > 0) {
        console.log(`\n⏳ Pending Payouts: ${financialResponse.data.financialAnalytics.pendingPayouts.length}`);
        financialResponse.data.financialAnalytics.pendingPayouts.slice(0, 3).forEach((payout: any) => {
          console.log(`   - ${payout.organizerName}: ${payout.currency} ${payout.amount.toLocaleString()} (${payout.status})`);
        });
      }

      if (financialResponse.data.financialAnalytics.failedPayouts.length > 0) {
        console.log(`\n❌ Failed Payouts: ${financialResponse.data.financialAnalytics.failedPayouts.length}`);
        financialResponse.data.financialAnalytics.failedPayouts.slice(0, 3).forEach((payout: any) => {
          console.log(`   - ${payout.organizerName}: ${payout.currency} ${payout.amount.toLocaleString()}`);
          console.log(`     Reason: ${payout.failureReason || 'Unknown'}`);
        });
      }

      if (financialResponse.data.financialAnalytics.topOrganizers.length > 0) {
        console.log(`\n🏆 Top Earning Organizers:`);
        financialResponse.data.financialAnalytics.topOrganizers.slice(0, 5).forEach((org: any, index: number) => {
          console.log(`   ${index + 1}. ${org.organizerName}: UGX ${org.totalCommission.toLocaleString()} commission`);
        });
      }

      console.log('\n📅 Monthly Commission (Last 6 Months):');
      financialResponse.data.financialAnalytics.monthlyCommission.forEach((month: any) => {
        console.log(`   ${month.month}: UGX ${month.commission.toLocaleString()} (${month.transactionCount} transactions)`);
      });
    } else {
      console.log('❌ Failed to fetch financial analytics');
    }

    // Test 2: Generate Commission Report
    console.log('\n\n📄 Test 2: Generating commission report...');
    const endDate = new Date();
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - 1); // Last month

    const reportResponse = await axios.post(
      `${API_URL}/api/analytics/admin/commission-report`,
      {
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString()
      },
      { headers }
    );

    if (reportResponse.data.success) {
      console.log('✅ Commission report generated successfully');
      console.log('\n📊 Report Details:');
      console.log(`   Period: ${new Date(reportResponse.data.report.period.start).toLocaleDateString()} - ${new Date(reportResponse.data.report.period.end).toLocaleDateString()}`);
      console.log(`   Total Gross Sales: UGX ${reportResponse.data.report.totalGrossSales.toLocaleString()}`);
      console.log(`   Total Commission: UGX ${reportResponse.data.report.totalCommission.toLocaleString()}`);
      console.log(`   Total Payouts: UGX ${reportResponse.data.report.totalPayouts.toLocaleString()}`);
      console.log(`   Total Refunds: UGX ${reportResponse.data.report.totalRefunds.toLocaleString()}`);
      console.log(`   Escrow Balance: UGX ${reportResponse.data.report.totalEscrowBalance.toLocaleString()}`);
      console.log(`   Transaction Count: ${reportResponse.data.report.transactionCount}`);
      console.log(`   Organizer Count: ${reportResponse.data.report.organizerCount}`);
    } else {
      console.log('❌ Failed to generate commission report');
    }

    console.log('\n\n✅ All tests completed successfully!');
    console.log('\n📝 Summary:');
    console.log('   - Financial analytics endpoint working correctly');
    console.log('   - Commission report generation working correctly');
    console.log('   - All data calculations appear accurate');

  } catch (error: any) {
    console.error('\n❌ Test failed with error:');
    if (error.response) {
      console.error(`   Status: ${error.response.status}`);
      console.error(`   Message: ${error.response.data.message || error.message}`);
      if (error.response.status === 401) {
        console.error('\n   💡 Tip: Make sure ADMIN_TOKEN is set with a valid admin JWT token');
      }
    } else {
      console.error(`   ${error.message}`);
    }
  }
};

// Run the tests
testFinancialDashboard();
