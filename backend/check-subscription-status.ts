/**
 * Quick script to check subscription status for a specific user
 * Run with: npx ts-node check-subscription-status.ts <email>
 * Example: npx ts-node check-subscription-status.ts agency@evinceevents.com
 */

import dotenv from 'dotenv';
import connectDB from './src/config/database';
import User from './src/models/User';
import Subscription from './src/models/Subscription';
import Event from './src/models/Event';

dotenv.config();

async function checkSubscriptionStatus() {
  const email = process.argv[2];

  if (!email) {
    console.log('❌ Please provide an email address');
    console.log('Usage: npx ts-node check-subscription-status.ts <email>');
    console.log('Example: npx ts-node check-subscription-status.ts agency@evinceevents.com');
    process.exit(1);
  }

  try {
    await connectDB();
    console.log(`\n🔍 Checking subscription status for: ${email}\n`);
    console.log('=' .repeat(70));

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      console.log('❌ User not found');
      process.exit(1);
    }

    console.log('\n👤 User Information:');
    console.log('-'.repeat(70));
    console.log(`Name: ${user.firstName} ${user.lastName}`);
    console.log(`Email: ${user.email}`);
    console.log(`Role: ${user.role}`);
    console.log(`Verified: ${user.isVerified ? 'Yes' : 'No'}`);
    console.log(`Registered: ${user.createdAt?.toLocaleDateString()}`);

    if (user.role !== 'agency') {
      console.log('\n⚠️  This user is not an agency. Subscriptions are only for agencies.');
      process.exit(0);
    }

    // Find subscription
    const subscription = await Subscription.findOne({
      user: user._id,
      status: { $in: ['trial', 'active'] }
    }).sort({ createdAt: -1 });

    console.log('\n📋 Subscription Status:');
    console.log('-'.repeat(70));

    if (!subscription) {
      console.log('❌ No active subscription found');
      console.log('\n💡 To fix this, run:');
      console.log('   npx ts-node fix-missing-subscriptions.ts');
      process.exit(1);
    }

    console.log(`✅ Active subscription found`);
    console.log(`\nPlan: ${subscription.plan.toUpperCase()}`);
    console.log(`Status: ${subscription.status}`);
    console.log(`Billing Cycle: ${subscription.billingCycle}`);
    console.log(`Amount: ${subscription.amount} ${subscription.currency}`);
    console.log(`Started: ${subscription.startDate.toLocaleDateString()}`);
    console.log(`Current Period: ${subscription.currentPeriodStart.toLocaleDateString()} - ${subscription.currentPeriodEnd.toLocaleDateString()}`);
    
    if (subscription.trialStart && subscription.trialEnd) {
      const now = new Date();
      const isInTrial = now >= subscription.trialStart && now <= subscription.trialEnd;
      console.log(`Trial: ${isInTrial ? 'Active' : 'Ended'} (${subscription.trialStart.toLocaleDateString()} - ${subscription.trialEnd.toLocaleDateString()})`);
    }

    // Plan limits
    console.log('\n📊 Plan Limits:');
    console.log('-'.repeat(70));
    
    const limits = {
      starter: {
        maxTicketsPerEvent: 100,
        maxEventsPerMonth: 10,
        commissionRate: 3.5,
        features: []
      },
      professional: {
        maxTicketsPerEvent: 1000,
        maxEventsPerMonth: 50,
        commissionRate: 2.9,
        features: ['Custom Branding', 'Advanced Analytics', 'Email Marketing']
      },
      enterprise: {
        maxTicketsPerEvent: 'Unlimited',
        maxEventsPerMonth: 'Unlimited',
        commissionRate: 2.5,
        features: ['Custom Branding', 'Advanced Analytics', 'Email Marketing', 'API Access', 'White Label', 'Dedicated Support']
      }
    };

    const planLimits = limits[subscription.plan as keyof typeof limits];
    console.log(`Max Tickets per Event: ${planLimits.maxTicketsPerEvent}`);
    console.log(`Max Events per Month: ${planLimits.maxEventsPerMonth}`);
    console.log(`Commission Rate: ${planLimits.commissionRate}%`);
    
    if (planLimits.features.length > 0) {
      console.log(`Features: ${planLimits.features.join(', ')}`);
    } else {
      console.log(`Features: Basic features only`);
    }

    // Usage statistics
    console.log('\n📈 Current Usage:');
    console.log('-'.repeat(70));

    // Count events this month
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const eventsThisMonth = await Event.countDocuments({
      organizer: user._id,
      createdAt: { $gte: startOfMonth }
    });

    console.log(`Events created this month: ${eventsThisMonth}/${planLimits.maxEventsPerMonth}`);

    // Count total events
    const totalEvents = await Event.countDocuments({ organizer: user._id });
    console.log(`Total events created: ${totalEvents}`);

    // Check if can create more events
    const canCreateMore = typeof planLimits.maxEventsPerMonth === 'number' 
      ? eventsThisMonth < planLimits.maxEventsPerMonth
      : true;

    console.log(`\nCan create more events: ${canCreateMore ? '✅ Yes' : '❌ No (limit reached)'}`);

    // Recommendations
    console.log('\n💡 Recommendations:');
    console.log('-'.repeat(70));

    if (subscription.plan === 'starter') {
      console.log('• Consider upgrading to Professional for:');
      console.log('  - 10x more tickets per event (1,000 vs 100)');
      console.log('  - 5x more events per month (50 vs 10)');
      console.log('  - Lower commission rate (2.9% vs 3.5%)');
      console.log('  - Custom branding, analytics, and email marketing');
    } else if (subscription.plan === 'professional') {
      console.log('• Consider upgrading to Enterprise for:');
      console.log('  - Unlimited tickets and events');
      console.log('  - Lowest commission rate (2.5%)');
      console.log('  - API access and white label options');
      console.log('  - Dedicated support');
    } else {
      console.log('• You\'re on the best plan! Enjoy all premium features.');
    }

    console.log('\n' + '=' .repeat(70));
    console.log('✅ Subscription check complete!\n');

    process.exit(0);
  } catch (error: any) {
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  }
}

// Run the script
checkSubscriptionStatus();
