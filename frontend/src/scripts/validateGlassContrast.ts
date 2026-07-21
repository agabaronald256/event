#!/usr/bin/env ts-node
/**
 * CLI script to validate glass element contrast
 * 
 * Usage:
 *   npm run validate:glass
 *   or
 *   ts-node src/scripts/validateGlassContrast.ts
 */

import {
  runGlassContrastValidation,
  generateValidationReport,
  allGlassElementsPassWCAG,
} from '../utils/validateGlassContrast';

function main() {
  console.log('\n🔍 Running Glass Element Contrast Validation...\n');
  
  const results = runGlassContrastValidation();
  const report = generateValidationReport(results);
  
  console.log(report);
  
  const allPass = allGlassElementsPassWCAG();
  
  if (allPass) {
    console.log('✅ SUCCESS: All glass elements meet WCAG AA standards!\n');
    process.exit(0);
  } else {
    console.log('❌ FAILURE: Some glass elements do not meet WCAG AA standards.\n');
    console.log('Please review the failed elements above and update text colors accordingly.\n');
    console.log('Refer to frontend/src/docs/GLASS_CONTRAST_VALIDATION.md for guidance.\n');
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  main();
}

export { main };
