/**
 * Security Middleware Test Script
 * Tests the security enhancements implemented for payment endpoints
 */

import axios from 'axios';

const API_URL = process.env.API_URL || 'http://localhost:5000';

interface TestResult {
  name: string;
  passed: boolean;
  message: string;
}

const results: TestResult[] = [];

/**
 * Test 1: Rate Limiting on Payment Endpoints
 */
async function testRateLimiting() {
  console.log('\n🔒 Testing Rate Limiting...');
  
  try {
    const requests = [];
    
    // Make 12 requests (limit is 10)
    for (let i = 0; i < 12; i++) {
      requests.push(
        axios.post(`${API_URL}/api/payments/initiate`, {
          eventId: 'test',
          tickets: []
        }, {
          headers: {
            'Authorization': 'Bearer invalid_token'
          },
          validateStatus: () => true // Don't throw on any status
        })
      );
    }
    
    const responses = await Promise.all(requests);
    const rateLimited = responses.some(r => r.status === 429);
    
    if (rateLimited) {
      results.push({
        name: 'Rate Limiting',
        passed: true,
        message: 'Rate limiting is working - requests were blocked after limit'
      });
      console.log('✅ Rate limiting is working');
    } else {
      results.push({
        name: 'Rate Limiting',
        passed: false,
        message: 'Rate limiting may not be working - no 429 responses received'
      });
      console.log('⚠️  Rate limiting may not be working');
    }
  } catch (error: any) {
    results.push({
      name: 'Rate Limiting',
      passed: false,
      message: `Error testing rate limiting: ${error.message}`
    });
    console.log('❌ Error testing rate limiting:', error.message);
  }
}

/**
 * Test 2: CSRF Token Generation
 */
async function testCsrfToken() {
  console.log('\n🔒 Testing CSRF Token Generation...');
  
  try {
    const response = await axios.get(`${API_URL}/api/auth/csrf-token`, {
      headers: {
        'Authorization': 'Bearer invalid_token'
      },
      validateStatus: () => true
    });
    
    // Should return 401 without valid auth
    if (response.status === 401) {
      results.push({
        name: 'CSRF Token Endpoint',
        passed: true,
        message: 'CSRF token endpoint requires authentication'
      });
      console.log('✅ CSRF token endpoint requires authentication');
    } else {
      results.push({
        name: 'CSRF Token Endpoint',
        passed: false,
        message: `Unexpected status: ${response.status}`
      });
      console.log('⚠️  CSRF token endpoint returned unexpected status:', response.status);
    }
  } catch (error: any) {
    results.push({
      name: 'CSRF Token Endpoint',
      passed: false,
      message: `Error testing CSRF token: ${error.message}`
    });
    console.log('❌ Error testing CSRF token:', error.message);
  }
}

/**
 * Test 3: Webhook Signature Verification
 */
async function testWebhookSignature() {
  console.log('\n🔒 Testing Webhook Signature Verification...');
  
  try {
    // Test without signature
    const response1 = await axios.post(`${API_URL}/api/payments/webhook/flutterwave`, {
      event: 'charge.completed'
    }, {
      validateStatus: () => true
    });
    
    if (response1.status === 403) {
      results.push({
        name: 'Webhook Signature - Missing',
        passed: true,
        message: 'Webhook rejects requests without signature'
      });
      console.log('✅ Webhook rejects requests without signature');
    } else {
      results.push({
        name: 'Webhook Signature - Missing',
        passed: false,
        message: `Expected 403, got ${response1.status}`
      });
      console.log('⚠️  Webhook should reject requests without signature');
    }
    
    // Test with invalid signature
    const response2 = await axios.post(`${API_URL}/api/payments/webhook/flutterwave`, {
      event: 'charge.completed'
    }, {
      headers: {
        'verif-hash': 'invalid_signature'
      },
      validateStatus: () => true
    });
    
    if (response2.status === 403) {
      results.push({
        name: 'Webhook Signature - Invalid',
        passed: true,
        message: 'Webhook rejects requests with invalid signature'
      });
      console.log('✅ Webhook rejects requests with invalid signature');
    } else {
      results.push({
        name: 'Webhook Signature - Invalid',
        passed: false,
        message: `Expected 403, got ${response2.status}`
      });
      console.log('⚠️  Webhook should reject requests with invalid signature');
    }
  } catch (error: any) {
    results.push({
      name: 'Webhook Signature Verification',
      passed: false,
      message: `Error testing webhook signature: ${error.message}`
    });
    console.log('❌ Error testing webhook signature:', error.message);
  }
}

/**
 * Test 4: PCI Compliance - Card Data Detection
 */
async function testPciCompliance() {
  console.log('\n🔒 Testing PCI Compliance...');
  
  try {
    // Test with potential card number
    const response = await axios.post(`${API_URL}/api/payments/initiate`, {
      eventId: 'test',
      tickets: [],
      cardNumber: '4111111111111111', // Test card number pattern
      cvv: '123'
    }, {
      headers: {
        'Authorization': 'Bearer invalid_token'
      },
      validateStatus: () => true
    });
    
    if (response.status === 400 && response.data.message?.includes('card data')) {
      results.push({
        name: 'PCI Compliance',
        passed: true,
        message: 'System blocks requests containing card data'
      });
      console.log('✅ System blocks requests containing card data');
    } else {
      results.push({
        name: 'PCI Compliance',
        passed: false,
        message: 'System should block requests with card data patterns'
      });
      console.log('⚠️  System should block requests with card data patterns');
    }
  } catch (error: any) {
    results.push({
      name: 'PCI Compliance',
      passed: false,
      message: `Error testing PCI compliance: ${error.message}`
    });
    console.log('❌ Error testing PCI compliance:', error.message);
  }
}

/**
 * Test 5: Input Validation
 */
async function testInputValidation() {
  console.log('\n🔒 Testing Input Validation...');
  
  try {
    // Test with invalid currency
    const response = await axios.post(`${API_URL}/api/payments/initiate`, {
      eventId: 'test',
      tickets: [{ ticketType: 'VIP', quantity: 1 }],
      currency: 'INVALID'
    }, {
      headers: {
        'Authorization': 'Bearer invalid_token'
      },
      validateStatus: () => true
    });
    
    if (response.status === 400 && response.data.message?.includes('currency')) {
      results.push({
        name: 'Input Validation',
        passed: true,
        message: 'System validates currency codes'
      });
      console.log('✅ System validates currency codes');
    } else {
      results.push({
        name: 'Input Validation',
        passed: false,
        message: 'System should validate currency codes'
      });
      console.log('⚠️  System should validate currency codes');
    }
  } catch (error: any) {
    results.push({
      name: 'Input Validation',
      passed: false,
      message: `Error testing input validation: ${error.message}`
    });
    console.log('❌ Error testing input validation:', error.message);
  }
}

/**
 * Test 6: Security Headers
 */
async function testSecurityHeaders() {
  console.log('\n🔒 Testing Security Headers...');
  
  try {
    const response = await axios.get(`${API_URL}/api/health`, {
      validateStatus: () => true
    });
    
    const headers = response.headers;
    const requiredHeaders = [
      'x-frame-options',
      'x-content-type-options',
      'x-xss-protection'
    ];
    
    const missingHeaders = requiredHeaders.filter(h => !headers[h]);
    
    if (missingHeaders.length === 0) {
      results.push({
        name: 'Security Headers',
        passed: true,
        message: 'All required security headers are present'
      });
      console.log('✅ All required security headers are present');
    } else {
      results.push({
        name: 'Security Headers',
        passed: false,
        message: `Missing headers: ${missingHeaders.join(', ')}`
      });
      console.log('⚠️  Missing security headers:', missingHeaders.join(', '));
    }
  } catch (error: any) {
    results.push({
      name: 'Security Headers',
      passed: false,
      message: `Error testing security headers: ${error.message}`
    });
    console.log('❌ Error testing security headers:', error.message);
  }
}

/**
 * Run all tests
 */
async function runTests() {
  console.log('🚀 Starting Security Middleware Tests...');
  console.log(`Testing API at: ${API_URL}`);
  console.log('Note: Server must be running for tests to work\n');
  
  await testRateLimiting();
  await testCsrfToken();
  await testWebhookSignature();
  await testPciCompliance();
  await testInputValidation();
  await testSecurityHeaders();
  
  // Print summary
  console.log('\n' + '='.repeat(60));
  console.log('📊 Test Summary');
  console.log('='.repeat(60));
  
  const passed = results.filter(r => r.passed).length;
  const total = results.length;
  
  results.forEach(result => {
    const icon = result.passed ? '✅' : '❌';
    console.log(`${icon} ${result.name}: ${result.message}`);
  });
  
  console.log('\n' + '='.repeat(60));
  console.log(`Results: ${passed}/${total} tests passed`);
  console.log('='.repeat(60));
  
  if (passed === total) {
    console.log('\n🎉 All security tests passed!');
  } else {
    console.log('\n⚠️  Some security tests failed. Review the results above.');
  }
}

// Run tests
runTests().catch(error => {
  console.error('Fatal error running tests:', error);
  process.exit(1);
});
