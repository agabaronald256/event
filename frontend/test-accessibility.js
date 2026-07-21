/**
 * Accessibility Testing Script
 * 
 * This script provides automated accessibility testing for the Evince Events platform.
 * It uses axe-core to check for WCAG 2.1 Level AA compliance.
 * 
 * Usage:
 * 1. Install dependencies: npm install --save-dev @axe-core/puppeteer puppeteer
 * 2. Start the development server: npm start
 * 3. Run this script: node test-accessibility.js
 */

const { AxePuppeteer } = require('@axe-core/puppeteer');
const puppeteer = require('puppeteer');

const pages = [
  { url: 'http://localhost:3000', name: 'Home' },
  { url: 'http://localhost:3000/events', name: 'Events Listing' },
  { url: 'http://localhost:3000/profile', name: 'Profile' },
  { url: 'http://localhost:3000/dashboard', name: 'Dashboard' },
  { url: 'http://localhost:3000/admin', name: 'Admin Panel' },
];

async function runAccessibilityTests() {
  console.log('🚀 Starting Accessibility Tests...\n');
  
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 720 });
  
  let totalViolations = 0;
  const results = [];
  
  for (const testPage of pages) {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`Testing: ${testPage.name}`);
    console.log(`URL: ${testPage.url}`);
    console.log('='.repeat(60));
    
    try {
      await page.goto(testPage.url, { waitUntil: 'networkidle2', timeout: 10000 });
      
      // Run axe accessibility tests
      const axeResults = await new AxePuppeteer(page)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      
      const violations = axeResults.violations;
      totalViolations += violations.length;
      
      console.log(`\n✓ Test completed`);
      console.log(`Violations found: ${violations.length}`);
      
      if (violations.length > 0) {
        console.log('\n⚠️  Issues found:\n');
        
        violations.forEach((violation, index) => {
          console.log(`${index + 1}. ${violation.id}`);
          console.log(`   Description: ${violation.description}`);
          console.log(`   Impact: ${violation.impact}`);
          console.log(`   Help: ${violation.helpUrl}`);
          console.log(`   Affected elements: ${violation.nodes.length}`);
          
          // Show first affected element
          if (violation.nodes.length > 0) {
            console.log(`   Example: ${violation.nodes[0].html.substring(0, 100)}...`);
          }
          console.log('');
        });
      } else {
        console.log('✅ No accessibility violations found!');
      }
      
      results.push({
        page: testPage.name,
        url: testPage.url,
        violations: violations.length,
        issues: violations
      });
      
    } catch (error) {
      console.error(`❌ Error testing ${testPage.name}:`, error.message);
      results.push({
        page: testPage.name,
        url: testPage.url,
        error: error.message
      });
    }
  }
  
  await browser.close();
  
  // Print summary
  console.log('\n' + '='.repeat(60));
  console.log('SUMMARY');
  console.log('='.repeat(60));
  console.log(`\nTotal pages tested: ${pages.length}`);
  console.log(`Total violations found: ${totalViolations}\n`);
  
  results.forEach(result => {
    if (result.error) {
      console.log(`❌ ${result.page}: Error - ${result.error}`);
    } else {
      const status = result.violations === 0 ? '✅' : '⚠️';
      console.log(`${status} ${result.page}: ${result.violations} violation(s)`);
    }
  });
  
  console.log('\n' + '='.repeat(60));
  
  if (totalViolations === 0) {
    console.log('🎉 All tests passed! No accessibility violations found.');
  } else {
    console.log('⚠️  Please review and fix the violations listed above.');
  }
  
  console.log('='.repeat(60) + '\n');
  
  // Exit with appropriate code
  process.exit(totalViolations > 0 ? 1 : 0);
}

// Run the tests
runAccessibilityTests().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
