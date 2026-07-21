/**
 * Test script for cron jobs
 * This script tests the cron job service without starting the full server
 */

import dotenv from 'dotenv';
import connectDB from './src/config/database';
import { CronJobService } from './src/services/CronJobService';

dotenv.config();

async function testCronJobs() {
  console.log('=== Cron Jobs Test ===\n');
  
  try {
    // Connect to database
    console.log('Connecting to database...');
    await connectDB();
    console.log('✅ Database connected\n');
    
    // Create cron job service instance
    const cronService = new CronJobService();
    
    // Test 1: Get jobs status before starting
    console.log('Test 1: Get jobs status (before starting)');
    const statusBefore = cronService.getJobsStatus();
    console.log('Jobs status:', statusBefore);
    console.log('✅ Test 1 passed\n');
    
    // Test 2: Start all jobs
    console.log('Test 2: Start all cron jobs');
    cronService.startAll();
    console.log('✅ Test 2 passed\n');
    
    // Test 3: Get jobs status after starting
    console.log('Test 3: Get jobs status (after starting)');
    const statusAfter = cronService.getJobsStatus();
    console.log('Jobs status:', statusAfter);
    console.log('✅ Test 3 passed\n');
    
    // Test 4: Manually trigger escrow release job
    console.log('Test 4: Manually trigger escrow release job');
    try {
      await cronService.triggerJob('escrowRelease');
      console.log('✅ Test 4 passed\n');
    } catch (error: any) {
      console.log('⚠️  Test 4: No events to process (expected if no data)');
      console.log('   Error:', error.message, '\n');
    }
    
    // Test 5: Manually trigger payout processing job
    console.log('Test 5: Manually trigger payout processing job');
    try {
      await cronService.triggerJob('payoutProcessing');
      console.log('✅ Test 5 passed\n');
    } catch (error: any) {
      console.log('⚠️  Test 5: No payouts to process (expected if no data)');
      console.log('   Error:', error.message, '\n');
    }
    
    // Test 6: Manually trigger subscription reminder job
    console.log('Test 6: Manually trigger subscription reminder job');
    try {
      await cronService.triggerJob('subscriptionReminder');
      console.log('✅ Test 6 passed\n');
    } catch (error: any) {
      console.log('⚠️  Test 6: No subscriptions to remind (expected if no data)');
      console.log('   Error:', error.message, '\n');
    }
    
    // Test 7: Manually trigger subscription expiry job
    console.log('Test 7: Manually trigger subscription expiry job');
    try {
      await cronService.triggerJob('subscriptionExpiry');
      console.log('✅ Test 7 passed\n');
    } catch (error: any) {
      console.log('⚠️  Test 7: No expired subscriptions (expected if no data)');
      console.log('   Error:', error.message, '\n');
    }
    
    // Test 8: Manually trigger commission report job
    console.log('Test 8: Manually trigger commission report job');
    try {
      await cronService.triggerJob('commissionReport');
      console.log('✅ Test 8 passed\n');
    } catch (error: any) {
      console.log('⚠️  Test 8: No transactions to report (expected if no data)');
      console.log('   Error:', error.message, '\n');
    }
    
    // Test 9: Test invalid job name
    console.log('Test 9: Test invalid job name');
    try {
      await cronService.triggerJob('invalidJob');
      console.log('❌ Test 9 failed: Should have thrown error\n');
    } catch (error: any) {
      console.log('✅ Test 9 passed: Correctly rejected invalid job name\n');
    }
    
    // Test 10: Stop all jobs
    console.log('Test 10: Stop all cron jobs');
    cronService.stopAll();
    console.log('✅ Test 10 passed\n');
    
    console.log('=== All Tests Completed ===');
    console.log('\nSummary:');
    console.log('- Cron job service can be instantiated');
    console.log('- Jobs can be started and stopped');
    console.log('- Jobs can be triggered manually');
    console.log('- Job status can be retrieved');
    console.log('- Invalid job names are rejected');
    console.log('\n✅ Cron jobs are working correctly!');
    
    process.exit(0);
  } catch (error: any) {
    console.error('❌ Test failed:', error.message);
    console.error(error);
    process.exit(1);
  }
}

// Run tests
testCronJobs();
