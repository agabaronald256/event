/**
 * Flutterwave Configuration Test Script
 * 
 * This script tests the Flutterwave payment gateway configuration
 * Run with: node test-flutterwave-config.js
 */

require('dotenv').config();

const requiredVars = [
  'FLUTTERWAVE_PUBLIC_KEY',
  'FLUTTERWAVE_SECRET_KEY',
  'FLUTTERWAVE_WEBHOOK_SECRET',
  'FLUTTERWAVE_MODE'
];

const optionalVars = [
  'FLUTTERWAVE_ENCRYPTION_KEY',
  'PAYMENT_PROVIDER'
];

console.log('='.repeat(60));
console.log('Flutterwave Configuration Test');
console.log('='.repeat(60));
console.log('');

// Check required variables
console.log('Required Environment Variables:');
console.log('-'.repeat(60));

let allPresent = true;
requiredVars.forEach(varName => {
  const value = process.env[varName];
  const status = value ? '✓' : '✗';
  const display = value ? `${value.substring(0, 20)}...` : 'NOT SET';
  
  console.log(`${status} ${varName}: ${display}`);
  
  if (!value) {
    allPresent = false;
  }
});

console.log('');

// Check optional variables
console.log('Optional Environment Variables:');
console.log('-'.repeat(60));

optionalVars.forEach(varName => {
  const value = process.env[varName];
  const status = value ? '✓' : '○';
  const display = value ? `${value.substring(0, 20)}...` : 'not set';
  
  console.log(`${status} ${varName}: ${display}`);
});

console.log('');

// Validate mode
const mode = process.env.FLUTTERWAVE_MODE || 'test';
if (mode !== 'test' && mode !== 'live') {
  console.log('⚠️  WARNING: Invalid FLUTTERWAVE_MODE. Must be "test" or "live".');
  allPresent = false;
} else {
  console.log(`Mode: ${mode.toUpperCase()}`);
}

console.log('');

// Check key format
const secretKey = process.env.FLUTTERWAVE_SECRET_KEY || '';
const publicKey = process.env.FLUTTERWAVE_PUBLIC_KEY || '';

if (secretKey && !secretKey.startsWith('FLWSECK_')) {
  console.log('⚠️  WARNING: Secret key format looks incorrect. Should start with FLWSECK_');
}

if (publicKey && !publicKey.startsWith('FLWPUBK_')) {
  console.log('⚠️  WARNING: Public key format looks incorrect. Should start with FLWPUBK_');
}

// Check test vs live keys
if (mode === 'test' && secretKey && !secretKey.includes('TEST')) {
  console.log('⚠️  WARNING: Using LIVE keys in TEST mode!');
}

if (mode === 'live' && secretKey && secretKey.includes('TEST')) {
  console.log('⚠️  WARNING: Using TEST keys in LIVE mode!');
}

console.log('');
console.log('='.repeat(60));

if (allPresent) {
  console.log('✓ Configuration Complete');
  console.log('');
  console.log('Next steps:');
  console.log('1. Start your backend server: npm run dev');
  console.log('2. Test payment initiation endpoint');
  console.log('3. Configure webhook URL in Flutterwave Dashboard');
  console.log('4. Test webhook with a payment');
  console.log('');
  console.log('See backend/FLUTTERWAVE_SETUP.md for detailed instructions.');
  process.exit(0);
} else {
  console.log('✗ Configuration Incomplete');
  console.log('');
  console.log('Please set all required environment variables in your .env file.');
  console.log('See backend/.env.example for reference.');
  console.log('See backend/FLUTTERWAVE_SETUP.md for setup instructions.');
  process.exit(1);
}
