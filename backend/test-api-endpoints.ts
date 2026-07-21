/**
 * API Endpoints Test Script
 * 
 * This script verifies that all new API endpoints are properly configured
 * and accessible. It doesn't test functionality, just endpoint availability.
 */

import express from 'express';

// Import routes
import paymentRoutes from './src/routes/payments';
import subscriptionRoutes from './src/routes/subscriptions';
import payoutRoutes from './src/routes/payouts';

const app = express();

// Mount routes
app.use('/api/payments', paymentRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/payouts', payoutRoutes);

// Extract routes from Express app
function extractRoutes(app: express.Application) {
  const routes: { method: string; path: string }[] = [];
  
  app._router.stack.forEach((middleware: any) => {
    if (middleware.route) {
      // Routes registered directly on the app
      const methods = Object.keys(middleware.route.methods);
      methods.forEach(method => {
        routes.push({
          method: method.toUpperCase(),
          path: middleware.route.path
        });
      });
    } else if (middleware.name === 'router') {
      // Router middleware
      middleware.handle.stack.forEach((handler: any) => {
        if (handler.route) {
          const methods = Object.keys(handler.route.methods);
          methods.forEach(method => {
            const basePath = middleware.regexp.source
              .replace('\\/?', '')
              .replace('(?=\\/|$)', '')
              .replace(/\\\//g, '/')
              .replace('^', '');
            
            routes.push({
              method: method.toUpperCase(),
              path: basePath + handler.route.path
            });
          });
        }
      });
    }
  });
  
  return routes;
}

// Test endpoint availability
console.log('🔍 Testing API Endpoint Configuration\n');
console.log('=' .repeat(60));

const routes = extractRoutes(app);

console.log('\n📋 Payment Endpoints:');
console.log('-'.repeat(60));
const paymentEndpoints = routes.filter(r => r.path.includes('/api/payments'));
paymentEndpoints.forEach(route => {
  console.log(`  ${route.method.padEnd(6)} ${route.path}`);
});

console.log('\n📋 Subscription Endpoints:');
console.log('-'.repeat(60));
const subscriptionEndpoints = routes.filter(r => r.path.includes('/api/subscriptions'));
subscriptionEndpoints.forEach(route => {
  console.log(`  ${route.method.padEnd(6)} ${route.path}`);
});

console.log('\n📋 Payout Endpoints:');
console.log('-'.repeat(60));
const payoutEndpoints = routes.filter(r => r.path.includes('/api/payouts'));
payoutEndpoints.forEach(route => {
  console.log(`  ${route.method.padEnd(6)} ${route.path}`);
});

console.log('\n' + '='.repeat(60));
console.log(`\n✅ Total Endpoints Configured: ${routes.length}`);
console.log(`   - Payment: ${paymentEndpoints.length}`);
console.log(`   - Subscription: ${subscriptionEndpoints.length}`);
console.log(`   - Payout: ${payoutEndpoints.length}`);

// Expected endpoints
const expectedEndpoints = {
  payment: [
    'POST /api/payments/initiate',
    'POST /api/payments/verify/:reference',
    'GET /api/payments/history',
    'GET /api/payments/order/:orderId',
    'GET /api/payments/logs/:orderId',
    'POST /api/payments/refund/:orderId',
    'POST /api/payments/webhook/flutterwave'
  ],
  subscription: [
    'GET /api/subscriptions/plans',
    'POST /api/subscriptions/create',
    'GET /api/subscriptions/current',
    'POST /api/subscriptions/upgrade',
    'POST /api/subscriptions/downgrade',
    'POST /api/subscriptions/cancel',
    'GET /api/subscriptions/check-limit/:limitType'
  ],
  payout: [
    'GET /api/payouts/earnings',
    'GET /api/payouts/earnings/by-event',
    'GET /api/payouts/history',
    'GET /api/payouts/escrow',
    'GET /api/payouts/:payoutId',
    'POST /api/payouts/request'
  ]
};

console.log('\n📊 Endpoint Coverage:');
console.log('-'.repeat(60));

let allPresent = true;

// Check payment endpoints
console.log('\nPayment Endpoints:');
expectedEndpoints.payment.forEach(endpoint => {
  const [method, path] = endpoint.split(' ');
  const found = routes.some(r => r.method === method && r.path === path);
  console.log(`  ${found ? '✅' : '❌'} ${endpoint}`);
  if (!found) allPresent = false;
});

// Check subscription endpoints
console.log('\nSubscription Endpoints:');
expectedEndpoints.subscription.forEach(endpoint => {
  const [method, path] = endpoint.split(' ');
  const found = routes.some(r => r.method === method && r.path === path);
  console.log(`  ${found ? '✅' : '❌'} ${endpoint}`);
  if (!found) allPresent = false;
});

// Check payout endpoints
console.log('\nPayout Endpoints:');
expectedEndpoints.payout.forEach(endpoint => {
  const [method, path] = endpoint.split(' ');
  const found = routes.some(r => r.method === method && r.path === path);
  console.log(`  ${found ? '✅' : '❌'} ${endpoint}`);
  if (!found) allPresent = false;
});

console.log('\n' + '='.repeat(60));

if (allPresent) {
  console.log('\n✅ All expected endpoints are configured correctly!');
  process.exit(0);
} else {
  console.log('\n❌ Some endpoints are missing or misconfigured.');
  process.exit(1);
}
