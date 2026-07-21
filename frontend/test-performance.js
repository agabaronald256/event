/**
 * Performance Testing Script
 * 
 * This script runs Lighthouse audits on key pages and generates a performance report.
 * 
 * Prerequisites:
 * npm install --save-dev lighthouse puppeteer
 * 
 * Usage:
 * 1. Start the development server: npm start
 * 2. Run this script: node test-performance.js
 */

const lighthouse = require('lighthouse');
const chromeLauncher = require('chrome-launcher');
const fs = require('fs');
const path = require('path');

const pages = [
  { url: 'http://localhost:3000', name: 'Home' },
  { url: 'http://localhost:3000/events', name: 'Events' },
  { url: 'http://localhost:3000/dashboard', name: 'Dashboard' },
];

const config = {
  extends: 'lighthouse:default',
  settings: {
    onlyCategories: ['performance', 'accessibility', 'best-practices'],
    formFactor: 'desktop',
    throttling: {
      rttMs: 40,
      throughputKbps: 10240,
      cpuSlowdownMultiplier: 1,
    },
    screenEmulation: {
      mobile: false,
      width: 1350,
      height: 940,
      deviceScaleFactor: 1,
      disabled: false,
    },
  },
};

async function runLighthouse(url, name) {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`Testing: ${name}`);
  console.log(`URL: ${url}`);
  console.log('='.repeat(60));

  const chrome = await chromeLauncher.launch({ chromeFlags: ['--headless'] });
  const options = {
    logLevel: 'error',
    output: 'json',
    port: chrome.port,
  };

  try {
    const runnerResult = await lighthouse(url, options, config);
    const { lhr } = runnerResult;

    // Extract key metrics
    const performance = lhr.categories.performance.score * 100;
    const accessibility = lhr.categories.accessibility.score * 100;
    const bestPractices = lhr.categories['best-practices'].score * 100;

    const metrics = {
      fcp: lhr.audits['first-contentful-paint'].displayValue,
      lcp: lhr.audits['largest-contentful-paint'].displayValue,
      tti: lhr.audits['interactive'].displayValue,
      tbt: lhr.audits['total-blocking-time'].displayValue,
      cls: lhr.audits['cumulative-layout-shift'].displayValue,
      si: lhr.audits['speed-index'].displayValue,
    };

    console.log('\n📊 Scores:');
    console.log(`  Performance: ${performance.toFixed(0)}/100`);
    console.log(`  Accessibility: ${accessibility.toFixed(0)}/100`);
    console.log(`  Best Practices: ${bestPractices.toFixed(0)}/100`);

    console.log('\n⚡ Core Web Vitals:');
    console.log(`  First Contentful Paint (FCP): ${metrics.fcp}`);
    console.log(`  Largest Contentful Paint (LCP): ${metrics.lcp}`);
    console.log(`  Time to Interactive (TTI): ${metrics.tti}`);
    console.log(`  Total Blocking Time (TBT): ${metrics.tbt}`);
    console.log(`  Cumulative Layout Shift (CLS): ${metrics.cls}`);
    console.log(`  Speed Index (SI): ${metrics.si}`);

    // Check if metrics meet targets
    const targets = {
      performance: 90,
      accessibility: 90,
      bestPractices: 90,
    };

    const passed = 
      performance >= targets.performance &&
      accessibility >= targets.accessibility &&
      bestPractices >= targets.bestPractices;

    if (passed) {
      console.log('\n✅ All targets met!');
    } else {
      console.log('\n⚠️  Some targets not met:');
      if (performance < targets.performance) {
        console.log(`  - Performance: ${performance.toFixed(0)} < ${targets.performance}`);
      }
      if (accessibility < targets.accessibility) {
        console.log(`  - Accessibility: ${accessibility.toFixed(0)} < ${targets.accessibility}`);
      }
      if (bestPractices < targets.bestPractices) {
        console.log(`  - Best Practices: ${bestPractices.toFixed(0)} < ${targets.bestPractices}`);
      }
    }

    await chrome.kill();

    return {
      name,
      url,
      scores: { performance, accessibility, bestPractices },
      metrics,
      passed,
    };
  } catch (error) {
    console.error(`❌ Error testing ${name}:`, error.message);
    await chrome.kill();
    return {
      name,
      url,
      error: error.message,
    };
  }
}

async function runAllTests() {
  console.log('🚀 Starting Performance Tests...\n');
  console.log('This may take a few minutes...\n');

  const results = [];

  for (const page of pages) {
    const result = await runLighthouse(page.url, page.name);
    results.push(result);
  }

  // Print summary
  console.log('\n' + '='.repeat(60));
  console.log('SUMMARY');
  console.log('='.repeat(60));

  let allPassed = true;

  results.forEach((result) => {
    if (result.error) {
      console.log(`\n❌ ${result.name}: Error - ${result.error}`);
      allPassed = false;
    } else {
      const status = result.passed ? '✅' : '⚠️';
      console.log(`\n${status} ${result.name}:`);
      console.log(`  Performance: ${result.scores.performance.toFixed(0)}/100`);
      console.log(`  Accessibility: ${result.scores.accessibility.toFixed(0)}/100`);
      console.log(`  Best Practices: ${result.scores.bestPractices.toFixed(0)}/100`);
      
      if (!result.passed) {
        allPassed = false;
      }
    }
  });

  console.log('\n' + '='.repeat(60));

  if (allPassed) {
    console.log('🎉 All tests passed! Performance targets met.');
  } else {
    console.log('⚠️  Some tests did not meet targets. Review results above.');
  }

  console.log('='.repeat(60) + '\n');

  // Save results to file
  const reportPath = path.join(__dirname, 'performance-report.json');
  fs.writeFileSync(reportPath, JSON.stringify(results, null, 2));
  console.log(`📄 Full report saved to: ${reportPath}\n`);

  // Exit with appropriate code
  process.exit(allPassed ? 0 : 1);
}

// Run the tests
runAllTests().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
