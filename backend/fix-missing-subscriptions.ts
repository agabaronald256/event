/**
 * Script to create default subscriptions for existing agencies
 * Run with: npx ts-node fix-missing-subscriptions.ts
 */

import dotenv from 'dotenv';
import connectDB from './src/config/database';
import User from './src/models/User';
import Subscription from './src/models/Subscription';
import SubscriptionService from './src/services/SubscriptionService';

dotenv.config();

async function fixMissingSubscriptions() {
  console.log('🔧 Fixing Missing Subscriptions for Agencies\n');
  console.log('=' .repeat(60));

  try {
    // Connect to database
    await connectDB();
    console.log('✅ Connected to database\n');

    // Find all agencies
    const agencies = await User.find({ role: 'agency' });
    console.log(`Found ${agencies.length} agencies\n`);

    const subscriptionService = new SubscriptionService();
    let fixed = 0;
    let skipped = 0;

    for (const agency of agencies) {
      console.log(`\nChecking agency: ${agency.email}`);

      // Check if agency already has a subscription
      const existingSubscription = await Subscription.findOne({
        user: agency._id,
        status: { $in: ['trial', 'active'] }
      });

      if (existingSubscription) {
        console.log(`  ⏭️  Already has ${existingSubscription.plan} subscription (${existingSubscription.status})`);
        skipped++;
        continue;
      }

      // Create default Starter subscription
      try {
        const subscription = await subscriptionService.createSubscription(
          agency._id.toString(),
          'starter',
          'monthly'
        );

        console.log(`  ✅ Created Starter subscription`);
        console.log(`     Status: ${subscription.status}`);
        console.log(`     Valid until: ${subscription.currentPeriodEnd.toLocaleDateString()}`);
        fixed++;
      } catch (error: any) {
        console.error(`  ❌ Failed to create subscription: ${error.message}`);
      }
    }

    console.log('\n' + '=' .repeat(60));
    console.log('\n📊 Summary:');
    console.log(`  Total agencies: ${agencies.length}`);
    console.log(`  Fixed: ${fixed}`);
    console.log(`  Skipped (already had subscription): ${skipped}`);
    console.log('\n✅ Done!');

    process.exit(0);
  } catch (error: any) {
    console.error('\n❌ Error:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

// Run the script
fixMissingSubscriptions();
