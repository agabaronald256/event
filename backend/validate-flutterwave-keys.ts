/**
 * Flutterwave API Keys Validation Script
 * 
 * This script validates your Flutterwave API keys by making test API calls
 * Run with: npx ts-node validate-flutterwave-keys.ts
 */

import dotenv from 'dotenv';
import axios from 'axios';

dotenv.config();

interface ValidationResult {
  test: string;
  status: 'pass' | 'fail' | 'warning';
  message: string;
  details?: any;
}

const results: ValidationResult[] = [];

async function validateFlutterwaveKeys() {
  console.log('🔑 Flutterwave API Keys Validation\n');
  console.log('=' .repeat(70));
  console.log();

  // Step 1: Check if keys are set
  console.log('Step 1: Checking Environment Variables');
  console.log('-'.repeat(70));

  const publicKey = process.env.FLUTTERWAVE_PUBLIC_KEY;
  const secretKey = process.env.FLUTTERWAVE_SECRET_KEY;
  const webhookSecret = process.env.FLUTTERWAVE_WEBHOOK_SECRET;
  const mode = process.env.FLUTTERWAVE_MODE;

  if (!publicKey) {
    results.push({
      test: 'Public Key',
      status: 'fail',
      message: 'FLUTTERWAVE_PUBLIC_KEY is not set in .env file'
    });
    console.log('❌ FLUTTERWAVE_PUBLIC_KEY: Not set');
  } else {
    results.push({
      test: 'Public Key',
      status: 'pass',
      message: 'Public key is set'
    });
    console.log(`✅ FLUTTERWAVE_PUBLIC_KEY: ${publicKey.substring(0, 20)}...`);
  }

  if (!secretKey) {
    results.push({
      test: 'Secret Key',
      status: 'fail',
      message: 'FLUTTERWAVE_SECRET_KEY is not set in .env file'
    });
    console.log('❌ FLUTTERWAVE_SECRET_KEY: Not set');
  } else {
    results.push({
      test: 'Secret Key',
      status: 'pass',
      message: 'Secret key is set'
    });
    console.log(`✅ FLUTTERWAVE_SECRET_KEY: ${secretKey.substring(0, 20)}...`);
  }

  if (!webhookSecret) {
    results.push({
      test: 'Webhook Secret',
      status: 'warning',
      message: 'FLUTTERWAVE_WEBHOOK_SECRET is not set (webhooks will fail)'
    });
    console.log('⚠️  FLUTTERWAVE_WEBHOOK_SECRET: Not set (optional for testing)');
  } else {
    results.push({
      test: 'Webhook Secret',
      status: 'pass',
      message: 'Webhook secret is set'
    });
    console.log(`✅ FLUTTERWAVE_WEBHOOK_SECRET: ${webhookSecret.substring(0, 15)}...`);
  }

  console.log(`✅ FLUTTERWAVE_MODE: ${mode || 'test'}`);
  console.log();

  if (!publicKey || !secretKey) {
    console.log('❌ Cannot proceed with validation - missing required keys\n');
    printSummary();
    process.exit(1);
  }

  // Step 2: Validate key format
  console.log('Step 2: Validating Key Format');
  console.log('-'.repeat(70));

  const publicKeyValid = publicKey.startsWith('FLWPUBK-') && publicKey.length > 20;
  const secretKeyValid = secretKey.startsWith('FLWSECK-') && secretKey.length > 20;

  if (publicKeyValid) {
    console.log('✅ Public key format is correct');
    results.push({
      test: 'Public Key Format',
      status: 'pass',
      message: 'Key format is valid'
    });
  } else {
    console.log('❌ Public key format is incorrect (should start with FLWPUBK-)');
    results.push({
      test: 'Public Key Format',
      status: 'fail',
      message: 'Invalid format - should start with FLWPUBK-'
    });
  }

  if (secretKeyValid) {
    console.log('✅ Secret key format is correct');
    results.push({
      test: 'Secret Key Format',
      status: 'pass',
      message: 'Key format is valid'
    });
  } else {
    console.log('❌ Secret key format is incorrect (should start with FLWSECK-)');
    results.push({
      test: 'Secret Key Format',
      status: 'fail',
      message: 'Invalid format - should start with FLWSECK-'
    });
  }

  // Check for placeholder keys
  if (publicKey.endsWith('-X') || secretKey.endsWith('-X')) {
    console.log('⚠️  Keys appear to be placeholder/example keys (ending with -X)');
    results.push({
      test: 'Placeholder Check',
      status: 'warning',
      message: 'Keys appear to be placeholders - get real keys from Flutterwave dashboard'
    });
  }

  console.log();

  // Step 3: Test API connectivity
  console.log('Step 3: Testing API Connectivity');
  console.log('-'.repeat(70));

  try {
    const response = await axios.get('https://api.flutterwave.com/v3/banks/NG', {
      headers: {
        'Authorization': `Bearer ${secretKey}`
      },
      timeout: 10000
    });

    if (response.status === 200) {
      console.log('✅ API connectivity successful');
      console.log(`   Retrieved ${response.data.data?.length || 0} banks from Nigeria`);
      results.push({
        test: 'API Connectivity',
        status: 'pass',
        message: 'Successfully connected to Flutterwave API'
      });
    }
  } catch (error: any) {
    if (error.response?.status === 401 || error.response?.data?.message?.includes('authorization')) {
      console.log('❌ API authentication failed - Invalid secret key');
      console.log('   Error:', error.response?.data?.message || error.message);
      results.push({
        test: 'API Connectivity',
        status: 'fail',
        message: 'Invalid secret key - authentication failed',
        details: error.response?.data
      });
    } else {
      console.log('⚠️  API connectivity test failed');
      console.log('   Error:', error.message);
      results.push({
        test: 'API Connectivity',
        status: 'warning',
        message: `Connection error: ${error.message}`
      });
    }
  }

  console.log();

  // Step 4: Test payment initiation (dry run)
  console.log('Step 4: Testing Payment Initiation (Dry Run)');
  console.log('-'.repeat(70));

  try {
    const testPayload = {
      tx_ref: `TEST-VALIDATION-${Date.now()}`,
      amount: 100,
      currency: 'UGX',
      redirect_url: 'https://example.com/callback',
      customer: {
        email: 'test@example.com',
        name: 'Test User',
        phonenumber: '+256700000000'
      },
      customizations: {
        title: 'Test Payment',
        description: 'API Key Validation Test'
      }
    };

    const response = await axios.post(
      'https://api.flutterwave.com/v3/payments',
      testPayload,
      {
        headers: {
          'Authorization': `Bearer ${secretKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 15000
      }
    );

    if (response.data.status === 'success') {
      console.log('✅ Payment initiation test successful');
      console.log('   Payment URL generated:', response.data.data.link?.substring(0, 50) + '...');
      results.push({
        test: 'Payment Initiation',
        status: 'pass',
        message: 'Successfully created test payment'
      });
    } else {
      console.log('⚠️  Payment initiation returned unexpected status');
      console.log('   Status:', response.data.status);
      results.push({
        test: 'Payment Initiation',
        status: 'warning',
        message: `Unexpected status: ${response.data.status}`
      });
    }
  } catch (error: any) {
    if (error.response?.status === 401 || error.response?.data?.message?.includes('authorization')) {
      console.log('❌ Payment initiation failed - Invalid secret key');
      console.log('   Error:', error.response?.data?.message || error.message);
      results.push({
        test: 'Payment Initiation',
        status: 'fail',
        message: 'Invalid secret key - cannot create payments',
        details: error.response?.data
      });
    } else {
      console.log('⚠️  Payment initiation test failed');
      console.log('   Error:', error.message);
      results.push({
        test: 'Payment Initiation',
        status: 'warning',
        message: `Error: ${error.message}`
      });
    }
  }

  console.log();

  // Print summary
  printSummary();
}

function printSummary() {
  console.log('=' .repeat(70));
  console.log('\n📊 Validation Summary\n');

  const passed = results.filter(r => r.status === 'pass').length;
  const failed = results.filter(r => r.status === 'fail').length;
  const warnings = results.filter(r => r.status === 'warning').length;

  console.log(`✅ Passed: ${passed}`);
  console.log(`❌ Failed: ${failed}`);
  console.log(`⚠️  Warnings: ${warnings}`);
  console.log();

  if (failed > 0) {
    console.log('❌ VALIDATION FAILED\n');
    console.log('Failed Tests:');
    results.filter(r => r.status === 'fail').forEach(r => {
      console.log(`  • ${r.test}: ${r.message}`);
    });
    console.log();
    console.log('🔧 How to Fix:');
    console.log('  1. Log in to https://dashboard.flutterwave.com/');
    console.log('  2. Make sure you\'re in TEST MODE (toggle at top right)');
    console.log('  3. Go to Settings → API Keys');
    console.log('  4. Copy your Test Public Key and Test Secret Key');
    console.log('  5. Update your .env file:');
    console.log('     FLUTTERWAVE_PUBLIC_KEY=FLWPUBK-your-actual-key-here');
    console.log('     FLUTTERWAVE_SECRET_KEY=FLWSECK-your-actual-key-here');
    console.log('  6. Restart your server');
    console.log();
    process.exit(1);
  } else if (warnings > 0) {
    console.log('⚠️  VALIDATION PASSED WITH WARNINGS\n');
    console.log('Warnings:');
    results.filter(r => r.status === 'warning').forEach(r => {
      console.log(`  • ${r.test}: ${r.message}`);
    });
    console.log();
    console.log('Your keys are valid, but you may want to address the warnings above.');
    console.log();
    process.exit(0);
  } else {
    console.log('✅ ALL VALIDATIONS PASSED!\n');
    console.log('Your Flutterwave API keys are valid and working correctly.');
    console.log('You can now process payments through your application.');
    console.log();
    process.exit(0);
  }
}

// Run validation
validateFlutterwaveKeys().catch(error => {
  console.error('\n❌ Validation script error:', error.message);
  process.exit(1);
});
