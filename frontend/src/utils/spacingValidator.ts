/**
 * Spacing Validation Utilities
 * 
 * Validates that spacing follows the design system scale
 * Requirements: 6.1, 6.2
 * Property 19: Sections use consistent spacing
 * Property 20: Elements have minimum spacing
 */

// Design system spacing scale (in rem)
export const SPACING_SCALE = {
  0: 0,
  1: 0.25,   // 4px
  2: 0.5,    // 8px - Minimum spacing
  3: 0.75,   // 12px
  4: 1,      // 16px - Base spacing
  5: 1.25,   // 20px
  6: 1.5,    // 24px - Card padding
  8: 2,      // 32px - Section spacing
  10: 2.5,   // 40px
  12: 3,     // 48px
  16: 4,     // 64px
  20: 5,     // 80px
  24: 6,     // 96px - Large section spacing
} as const;

// Minimum spacing requirement (8px / 0.5rem)
export const MINIMUM_SPACING = SPACING_SCALE[2];

/**
 * Converts rem to pixels
 */
export function remToPx(rem: number): number {
  return rem * 16; // Assuming 16px base font size
}

/**
 * Converts pixels to rem
 */
export function pxToRem(px: number): number {
  return px / 16;
}

/**
 * Checks if a spacing value is from the design system scale
 */
export function isValidSpacingValue(rem: number): boolean {
  const validValues = Object.values(SPACING_SCALE) as number[];
  return validValues.includes(rem);
}

/**
 * Gets the closest valid spacing value from the scale
 */
export function getClosestSpacingValue(rem: number): number {
  const validValues = Object.values(SPACING_SCALE);
  return validValues.reduce((prev, curr) => 
    Math.abs(curr - rem) < Math.abs(prev - rem) ? curr : prev
  );
}

/**
 * Validates that spacing meets minimum requirement
 */
export function meetsMinimumSpacing(rem: number): boolean {
  return rem >= MINIMUM_SPACING;
}

/**
 * Extracts spacing value from computed style
 */
export function getSpacingFromStyle(value: string): number {
  const match = value.match(/^([\d.]+)(px|rem)$/);
  if (!match) return 0;
  
  const [, num, unit] = match;
  const numValue = parseFloat(num);
  
  return unit === 'rem' ? numValue : pxToRem(numValue);
}

/**
 * Validates section spacing consistency
 * Checks that similar sections use the same padding values
 */
export function validateSectionSpacing(sections: HTMLElement[]): {
  isValid: boolean;
  inconsistencies: Array<{
    element: HTMLElement;
    expected: number;
    actual: number;
  }>;
} {
  if (sections.length === 0) {
    return { isValid: true, inconsistencies: [] };
  }

  const inconsistencies: Array<{
    element: HTMLElement;
    expected: number;
    actual: number;
  }> = [];

  // Get the first section's padding as reference
  const firstSection = sections[0];
  const firstStyle = window.getComputedStyle(firstSection);
  const expectedPaddingTop = getSpacingFromStyle(firstStyle.paddingTop);
  const expectedPaddingBottom = getSpacingFromStyle(firstStyle.paddingBottom);

  // Check all other sections
  for (let i = 1; i < sections.length; i++) {
    const section = sections[i];
    const style = window.getComputedStyle(section);
    const actualPaddingTop = getSpacingFromStyle(style.paddingTop);
    const actualPaddingBottom = getSpacingFromStyle(style.paddingBottom);

    if (actualPaddingTop !== expectedPaddingTop) {
      inconsistencies.push({
        element: section,
        expected: expectedPaddingTop,
        actual: actualPaddingTop,
      });
    }

    if (actualPaddingBottom !== expectedPaddingBottom) {
      inconsistencies.push({
        element: section,
        expected: expectedPaddingBottom,
        actual: actualPaddingBottom,
      });
    }
  }

  return {
    isValid: inconsistencies.length === 0,
    inconsistencies,
  };
}

/**
 * Validates minimum spacing between elements
 * Checks that adjacent elements have at least 8px spacing
 */
export function validateMinimumSpacing(container: HTMLElement): {
  isValid: boolean;
  violations: Array<{
    element1: HTMLElement;
    element2: HTMLElement;
    spacing: number;
  }>;
} {
  const children = Array.from(container.children) as HTMLElement[];
  const violations: Array<{
    element1: HTMLElement;
    element2: HTMLElement;
    spacing: number;
  }> = [];

  for (let i = 1; i < children.length; i++) {
    const prev = children[i - 1];
    const curr = children[i];

    const prevRect = prev.getBoundingClientRect();
    const currRect = curr.getBoundingClientRect();

    // Calculate vertical spacing
    const spacing = currRect.top - prevRect.bottom;
    const spacingRem = pxToRem(spacing);

    if (spacingRem < MINIMUM_SPACING && spacingRem > 0) {
      violations.push({
        element1: prev,
        element2: curr,
        spacing: spacingRem,
      });
    }
  }

  return {
    isValid: violations.length === 0,
    violations,
  };
}

/**
 * Validates grid gap consistency
 * Checks that all grids use consistent gap values
 */
export function validateGridGaps(grids: HTMLElement[]): {
  isValid: boolean;
  inconsistencies: Array<{
    element: HTMLElement;
    expected: number;
    actual: number;
  }>;
} {
  if (grids.length === 0) {
    return { isValid: true, inconsistencies: [] };
  }

  const inconsistencies: Array<{
    element: HTMLElement;
    expected: number;
    actual: number;
  }> = [];

  // Get the first grid's gap as reference
  const firstGrid = grids[0];
  const firstStyle = window.getComputedStyle(firstGrid);
  const expectedGap = getSpacingFromStyle(firstStyle.gap || firstStyle.rowGap);

  // Check all other grids
  for (let i = 1; i < grids.length; i++) {
    const grid = grids[i];
    const style = window.getComputedStyle(grid);
    const actualGap = getSpacingFromStyle(style.gap || style.rowGap);

    if (actualGap !== expectedGap) {
      inconsistencies.push({
        element: grid,
        expected: expectedGap,
        actual: actualGap,
      });
    }
  }

  return {
    isValid: inconsistencies.length === 0,
    inconsistencies,
  };
}

/**
 * Validates card padding consistency
 * Checks that all cards use consistent padding values
 */
export function validateCardPadding(cards: HTMLElement[]): {
  isValid: boolean;
  inconsistencies: Array<{
    element: HTMLElement;
    expected: number;
    actual: number;
  }>;
} {
  if (cards.length === 0) {
    return { isValid: true, inconsistencies: [] };
  }

  const inconsistencies: Array<{
    element: HTMLElement;
    expected: number;
    actual: number;
  }> = [];

  // Get the first card's padding as reference
  const firstCard = cards[0];
  const firstStyle = window.getComputedStyle(firstCard);
  const expectedPadding = getSpacingFromStyle(firstStyle.padding);

  // Check all other cards
  for (let i = 1; i < cards.length; i++) {
    const card = cards[i];
    const style = window.getComputedStyle(card);
    const actualPadding = getSpacingFromStyle(style.padding);

    if (actualPadding !== expectedPadding) {
      inconsistencies.push({
        element: card,
        expected: expectedPadding,
        actual: actualPadding,
      });
    }
  }

  return {
    isValid: inconsistencies.length === 0,
    inconsistencies,
  };
}

/**
 * Comprehensive spacing validation
 * Runs all spacing checks and returns a report
 */
export function validateSpacing(): {
  isValid: boolean;
  report: {
    sections: ReturnType<typeof validateSectionSpacing>;
    minimumSpacing: ReturnType<typeof validateMinimumSpacing>[];
    grids: ReturnType<typeof validateGridGaps>;
    cards: ReturnType<typeof validateCardPadding>;
  };
} {
  // Get all sections
  const sections = Array.from(document.querySelectorAll('section')) as HTMLElement[];
  const sectionValidation = validateSectionSpacing(sections);

  // Get all containers with spacing classes
  const spacingContainers = Array.from(
    document.querySelectorAll('[class*="space-y"], [class*="space-x"]')
  ) as HTMLElement[];
  const minimumSpacingValidations = spacingContainers.map(validateMinimumSpacing);

  // Get all grids
  const grids = Array.from(
    document.querySelectorAll('[class*="grid"]')
  ) as HTMLElement[];
  const gridValidation = validateGridGaps(grids);

  // Get all cards
  const cards = Array.from(
    document.querySelectorAll('[class*="card"], [class*="rounded-xl"]')
  ) as HTMLElement[];
  const cardValidation = validateCardPadding(cards);

  const isValid =
    sectionValidation.isValid &&
    minimumSpacingValidations.every(v => v.isValid) &&
    gridValidation.isValid &&
    cardValidation.isValid;

  return {
    isValid,
    report: {
      sections: sectionValidation,
      minimumSpacing: minimumSpacingValidations,
      grids: gridValidation,
      cards: cardValidation,
    },
  };
}

/**
 * Logs spacing validation report to console
 */
export function logSpacingReport(): void {
  const { isValid, report } = validateSpacing();

  console.group('🎨 Spacing Validation Report');
  
  console.log(`Overall Status: ${isValid ? '✅ PASS' : '❌ FAIL'}`);
  
  console.group('📏 Section Spacing');
  console.log(`Status: ${report.sections.isValid ? '✅ PASS' : '❌ FAIL'}`);
  if (!report.sections.isValid) {
    console.table(report.sections.inconsistencies.map(i => ({
      expected: `${i.expected}rem (${remToPx(i.expected)}px)`,
      actual: `${i.actual}rem (${remToPx(i.actual)}px)`,
    })));
  }
  console.groupEnd();

  console.group('📐 Minimum Spacing');
  const minimumSpacingViolations = report.minimumSpacing.filter(v => !v.isValid);
  console.log(`Status: ${minimumSpacingViolations.length === 0 ? '✅ PASS' : '❌ FAIL'}`);
  if (minimumSpacingViolations.length > 0) {
    minimumSpacingViolations.forEach(v => {
      console.table(v.violations.map(violation => ({
        spacing: `${violation.spacing}rem (${remToPx(violation.spacing)}px)`,
        minimum: `${MINIMUM_SPACING}rem (${remToPx(MINIMUM_SPACING)}px)`,
      })));
    });
  }
  console.groupEnd();

  console.group('🔲 Grid Gaps');
  console.log(`Status: ${report.grids.isValid ? '✅ PASS' : '❌ FAIL'}`);
  if (!report.grids.isValid) {
    console.table(report.grids.inconsistencies.map(i => ({
      expected: `${i.expected}rem (${remToPx(i.expected)}px)`,
      actual: `${i.actual}rem (${remToPx(i.actual)}px)`,
    })));
  }
  console.groupEnd();

  console.group('🎴 Card Padding');
  console.log(`Status: ${report.cards.isValid ? '✅ PASS' : '❌ FAIL'}`);
  if (!report.cards.isValid) {
    console.table(report.cards.inconsistencies.map(i => ({
      expected: `${i.expected}rem (${remToPx(i.expected)}px)`,
      actual: `${i.actual}rem (${remToPx(i.actual)}px)`,
    })));
  }
  console.groupEnd();

  console.groupEnd();
}

// Export for use in development
if (typeof window !== 'undefined') {
  (window as any).validateSpacing = validateSpacing;
  (window as any).logSpacingReport = logSpacingReport;
}
