/**
 * Quick test to verify environment variables are loading correctly
 * Run with: node test-env-loading.js
 */

require('dotenv').config();

console.log('🔍 Testing Environment Variable Loading\n');
console.log('=' .repeat(60));

const requiredVars = [
  'NODE_ENV',
  'PORT',
  'MONGODB_URI',
  'JWT_SECRET',
  'FLUTTERWAVE_PUBLIC_KEY',
  'FLUTTERWAVE_SECRET_KEY',
  'FLUTTERWAVE_WEBHOOK_SECRET',
  'FLUTTERWAVE_MODE',
  'PAYMENT_PROVIDER'
];

let allPresent = true;

requiredVars.forEach(varName => {
  const value = process.env[varName];
  const isPresent = !!value;
  const status = isPresent ? '✅' : '❌';
  
  if (!isPresent) {
    allPresent = false;
  }
  
  // Mask sensitive values
  let displayValue = value;
  if (value && (varName.includes('SECRET') || varName.includes('KEY') || varName.includes('URI'))) {
    if (value.length > 20) {
      displayValue = value.substring(0, 10) + '...' + value.substring(value.length - 5);
    } else {
      displayValue = '***masked***';
    }
  }
  
  console.log(`${status} ${varName.padEnd(30)} ${isPresent ? displayValue : 'NOT SET'}`);
});

console.log('=' .repeat(60));

if (allPresent) {
  console.log('\n✅ All required environment variables are set!');
  console.log('\nFlutterwave Configuration:');
  console.log(`  Mode: ${process.env.FLUTTERWAVE_MODE}`);
  console.log(`  Provider: ${process.env.PAYMENT_PROVIDER}`);
  process.exit(0);
} else {
  console.log('\n❌ Some required environment variables are missing!');
  console.log('\nPlease check your .env file and ensure all variables are set.');
  process.exit(1);
}
