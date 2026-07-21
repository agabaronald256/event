/**
 * Glass Element Contrast Validation Utility
 * 
 * This utility validates that all glass elements in the application
 * meet WCAG AA contrast standards for text readability.
 */

import { validateGlassTextContrast, GLASS_TEXT_COLORS } from './contrastValidator';

export interface GlassElement {
  className: string;
  textColor: string;
  backgroundColor: string;
  fontSize: number;
  fontWeight?: number;
  location: string;
}

export interface ValidationResult {
  element: GlassElement;
  isValid: boolean;
  ratio: number;
  requiredRatio: number;
  level: 'AA' | 'AAA' | 'fail';
  recommendation?: string;
}

/**
 * Validate a single glass element for text contrast
 */
export function validateGlassElement(element: GlassElement): ValidationResult {
  const result = validateGlassTextContrast(
    element.textColor,
    element.backgroundColor,
    element.fontSize,
    element.fontWeight
  );

  let recommendation: string | undefined;
  
  if (!result.isValid) {
    // Determine glass type from className
    if (element.className.includes('glass-light') || element.className.includes('glass-effect')) {
      recommendation = `Use dark text colors: ${GLASS_TEXT_COLORS.light.primary} (primary), ${GLASS_TEXT_COLORS.light.secondary} (secondary), or ${GLASS_TEXT_COLORS.light.heading} (heading)`;
    } else if (element.className.includes('glass-dark')) {
      recommendation = `Use light text colors: ${GLASS_TEXT_COLORS.dark.primary} (primary), ${GLASS_TEXT_COLORS.dark.secondary} (secondary), or ${GLASS_TEXT_COLORS.dark.heading} (heading)`;
    } else if (element.className.includes('glass-colored')) {
      recommendation = `Use dark text colors: ${GLASS_TEXT_COLORS.colored.primary} (primary), ${GLASS_TEXT_COLORS.colored.secondary} (secondary), or ${GLASS_TEXT_COLORS.colored.heading} (heading)`;
    }
  }

  return {
    element,
    isValid: result.isValid,
    ratio: result.ratio,
    requiredRatio: result.requiredRatio,
    level: result.level,
    recommendation,
  };
}

/**
 * Validate multiple glass elements
 */
export function validateGlassElements(elements: GlassElement[]): ValidationResult[] {
  return elements.map(validateGlassElement);
}

/**
 * Generate a validation report
 */
export function generateValidationReport(results: ValidationResult[]): string {
  const failedElements = results.filter(r => !r.isValid);
  const passedElements = results.filter(r => r.isValid);
  
  let report = '=== Glass Element Contrast Validation Report ===\n\n';
  report += `Total Elements: ${results.length}\n`;
  report += `Passed (WCAG AA): ${passedElements.length}\n`;
  report += `Failed: ${failedElements.length}\n\n`;
  
  if (failedElements.length > 0) {
    report += '--- Failed Elements ---\n\n';
    failedElements.forEach((result, index) => {
      report += `${index + 1}. ${result.element.location}\n`;
      report += `   Class: ${result.element.className}\n`;
      report += `   Text Color: ${result.element.textColor}\n`;
      report += `   Background: ${result.element.backgroundColor}\n`;
      report += `   Font Size: ${result.element.fontSize}px\n`;
      report += `   Contrast Ratio: ${result.ratio}:1 (Required: ${result.requiredRatio}:1)\n`;
      report += `   Level: ${result.level}\n`;
      if (result.recommendation) {
        report += `   Recommendation: ${result.recommendation}\n`;
      }
      report += '\n';
    });
  }
  
  if (passedElements.length > 0) {
    report += '--- Passed Elements ---\n\n';
    passedElements.forEach((result, index) => {
      report += `${index + 1}. ${result.element.location}\n`;
      report += `   Class: ${result.element.className}\n`;
      report += `   Contrast Ratio: ${result.ratio}:1 (Level ${result.level})\n\n`;
    });
  }
  
  return report;
}

/**
 * Known glass elements in the application
 * This list should be updated as new glass elements are added
 */
export const KNOWN_GLASS_ELEMENTS: GlassElement[] = [
  // Home page - Search bar container
  {
    className: 'glass-light',
    textColor: '#525252', // neutral-600 (from input placeholder)
    backgroundColor: '#FFFFFF', // white (actual input background)
    fontSize: 16,
    location: 'Home.tsx - Search bar container',
  },
  // Test design system - Light glass card
  {
    className: 'glass-light',
    textColor: '#404040', // neutral-700 (default from CSS)
    backgroundColor: '#FFFFFF', // Approximation of glass-light on gradient
    fontSize: 16,
    location: 'test-design-system.tsx - Light glass effect demo',
  },
  // Card glass variant
  {
    className: 'card-glass',
    textColor: '#404040', // neutral-700 (default from CSS)
    backgroundColor: '#FFFFFF', // white background approximation
    fontSize: 16,
    location: 'test-design-system.tsx - Glass card',
  },
];

/**
 * Run validation on all known glass elements
 */
export function runGlassContrastValidation(): ValidationResult[] {
  return validateGlassElements(KNOWN_GLASS_ELEMENTS);
}

/**
 * Check if all glass elements pass WCAG AA
 */
export function allGlassElementsPassWCAG(): boolean {
  const results = runGlassContrastValidation();
  return results.every(r => r.isValid);
}
