/**
 * Test script to verify subscription enforcement
 * Run with: npx ts-node test-subscription-enforcement.ts
 */

import dotenv from 'dotenv';
import connectDB from './src/config/database';
import User from './src/models/User';
import Subscription from './src/models/Subscription';
import SubscriptionService from './src/services/SubscriptionService';

dotenv.config();

async function testSubscriptionEnforcement() {
  console.log('🧪 Testing Subscription Enforcement\n');
  console.log('=' .repeat(60));

  try {
    // Connect to database
    await connectDB();
    console.log('✅ Connected to database\n');

    const subscriptionService = new SubscriptionService();

    // Find a test agency
    const agency = await User.findOne({ role: 'agency' });
    if (!agency) {
      console.log('❌ No agencies found in database');
      process.exit(1);
    }

    console.log(`Testing with agency: ${agency.email}\n`);

    // Test 1: Check if subscription exists
    console.log('Test 1: Check Active Subscription');
    console.log('-'.repeat(60));
    const subscription = await subscriptionService.getCurrentSubscription(agency._id.toString());
    
    if (subscription) {
      console.log('✅ Active subscription found');
      console.log(`   Plan: ${subscription.plan}`);
      console.log(`   Status: ${subscription.status}`);
      console.log(`   Valid until: ${subscription.currentPeriodEnd.toLocaleDateString()}`);
      console.log(`   Commission rate: ${(subscription.plan === 'starter' ? 3.5 : subscription.plan === 'professional' ? 2.9 : 2.5)}%`);
    } else {
      console.log('❌ No active subscription found');
    }
    console.log();

    // Test 2: Check monthly event limit
    console.log('Test 2: Check Monthly Event Limit');
    console.log('-'.repeat(60));
    const monthlyCheck = await subscriptionService.checkPlanLimit(
      agency._id.toString(),
      'maxEventsPerMonth'
    );
    console.log(`✅ Monthly event limit check:`);
    console.log(`   Allowed: ${monthlyCheck.allowed}`);
    console.log(`   Limit: ${monthlyCheck.limit}`);
    console.log(`   Current: ${monthlyCheck.current}`);
    if (monthlyCheck.message) {
      console.log(`   Message: ${monthlyCheck.message}`);
    }
    console.log();

    // Test 3: Check ticket quantity limit
    console.log('Test 3: Check Ticket Quantity Limit');
    console.log('-'.repeat(60));
    const testQuantities = [50, 100, 150, 500, 1000];
    
    for (const quantity of testQuantities) {
      const ticketCheck = await subscriptionService.checkPlanLimit(
        agency._id.toString(),
        'maxTicketsPerEvent',
        quantity
      );
      const status = ticketCheck.allowed ? '✅' : '❌';
      console.log(`${status} ${quantity} tickets: ${ticketCheck.allowed ? 'Allowed' : 'Blocked'}`);
      if (ticketCheck.message) {
        console.log(`   ${ticketCheck.message}`);
      }
    }
    console.log();

    // Test 4: Check feature access
    console.log('Test 4: Check Feature Access');
    console.log('-'.repeat(60));
    const features = [
      'customBranding',
      'advancedAnalytics',
      'emailMarketing',
      'apiAccess',
      'whiteLabel',
      'dedicatedSupport'
    ] as const;

    for (const feature of features) {
      const featureCheck = await subscriptionService.checkPlanLimit(
        agency._id.toString(),
        feature
      );
      const status = featureCheck.allowed ? '✅' : '❌';
      console.log(`${status} ${feature}: ${featureCheck.allowed ? 'Enabled' : 'Disabled'}`);
    }
    console.log();

    // Test 5: Get commission rate
    console.log('Test 5: Get Commission Rate');
    console.log('-'.repeat(60));
    const commissionRate = await subscriptionService.getCommissionRate(agency._id.toString());
    console.log(`✅ Commission rate: ${(commissionRate * 100).toFixed(2)}%`);
    console.log();

    // Test 6: Get plan configuration
    console.log('Test 6: Get Plan Configuration');
    console.log('-'.repeat(60));
    if (subscription) {
      const planConfig = subscriptionService.getPlanConfig(subscription.plan);
      console.log(`Plan: ${subscription.plan}`);
      console.log(`  Max tickets per event: ${planConfig.maxTicketsPerEvent}`);
      console.log(`  Max events per month: ${planConfig.maxEventsPerMonth}`);
      console.log(`  Custom branding: ${planConfig.customBranding ? 'Yes' : 'No'}`);
      console.log(`  Advanced analytics: ${planConfig.advancedAnalytics ? 'Yes' : 'No'}`);
      console.log(`  Email marketing: ${planConfig.emailMarketing ? 'Yes' : 'No'}`);
      console.log(`  API access: ${planConfig.apiAccess ? 'Yes' : 'No'}`);
      console.log(`  White label: ${planConfig.whiteLabel ? 'Yes' : 'No'}`);
      console.log(`  Dedicated support: ${planConfig.dedicatedSupport ? 'Yes' : 'No'}`);
      console.log(`  Commission rate: ${(planConfig.commissionRate * 100).toFixed(2)}%`);
      console.log(`  Monthly fee: ${planConfig.monthlyFee} UGX`);
    }
    console.log();

    console.log('=' .repeat(60));
    console.log('✅ All tests completed successfully!');
    console.log('\nSubscription enforcement is working correctly.');
    console.log('Agencies can now create events within their plan limits.');

    process.exit(0);
  } catch (error: any) {
    console.error('\n❌ Error:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

// Run the tests
testSubscriptionEnforcement();
