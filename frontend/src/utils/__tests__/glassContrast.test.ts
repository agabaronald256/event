/**
 * Tests for glass element contrast validation
 * Ensures all glassmorphism elements meet WCAG AA standards
 */

import {
  validateGlassElement,
  runGlassContrastValidation,
  allGlassElementsPassWCAG,
  generateValidationReport,
  KNOWN_GLASS_ELEMENTS,
} from '../validateGlassContrast';

describe('Glass Element Contrast Validation', () => {
  describe('validateGlassElement', () => {
    it('should validate glass-light with correct text color', () => {
      const element = {
        className: 'glass-light',
        textColor: '#404040', // neutral-700
        backgroundColor: '#FFFFFF',
        fontSize: 16,
        location: 'Test element',
      };

      const result = validateGlassElement(element);
      
      expect(result.isValid).toBe(true);
      expect(result.level).toMatch(/AA|AAA/);
      expect(result.ratio).toBeGreaterThanOrEqual(4.5);
    });

    it('should fail validation for glass-light with light text', () => {
      const element = {
        className: 'glass-light',
        textColor: '#FFFFFF', // white text on light background
        backgroundColor: '#FFFFFF',
        fontSize: 16,
        location: 'Test element',
      };

      const result = validateGlassElement(element);
      
      expect(result.isValid).toBe(false);
      expect(result.recommendation).toBeDefined();
    });

    it('should validate glass-dark with correct text color', () => {
      const element = {
        className: 'glass-dark',
        textColor: '#FAFAFA', // neutral-50
        backgroundColor: '#000000',
        fontSize: 16,
        location: 'Test element',
      };

      const result = validateGlassElement(element);
      
      expect(result.isValid).toBe(true);
      expect(result.level).toMatch(/AA|AAA/);
    });

    it('should fail validation for glass-dark with dark text', () => {
      const element = {
        className: 'glass-dark',
        textColor: '#404040', // dark text on dark background
        backgroundColor: '#000000',
        fontSize: 16,
        location: 'Test element',
      };

      const result = validateGlassElement(element);
      
      expect(result.isValid).toBe(false);
      expect(result.recommendation).toBeDefined();
    });

    it('should validate glass-colored with correct text color', () => {
      const element = {
        className: 'glass-colored',
        textColor: '#262626', // neutral-800
        backgroundColor: '#FFFFFF',
        fontSize: 16,
        location: 'Test element',
      };

      const result = validateGlassElement(element);
      
      expect(result.isValid).toBe(true);
      expect(result.level).toMatch(/AA|AAA/);
    });

    it('should have lower requirements for large text', () => {
      const normalText = {
        className: 'glass-light',
        textColor: '#737373', // neutral-500
        backgroundColor: '#FFFFFF',
        fontSize: 16,
        location: 'Normal text',
      };

      const largeText = {
        className: 'glass-light',
        textColor: '#737373', // neutral-500
        backgroundColor: '#FFFFFF',
        fontSize: 24, // Large text
        location: 'Large text',
      };

      const normalResult = validateGlassElement(normalText);
      const largeResult = validateGlassElement(largeText);

      // Large text has lower requirements (3:1 vs 4.5:1)
      expect(largeResult.requiredRatio).toBeLessThan(normalResult.requiredRatio);
    });
  });

  describe('runGlassContrastValidation', () => {
    it('should validate all known glass elements', () => {
      const results = runGlassContrastValidation();
      
      expect(results).toHaveLength(KNOWN_GLASS_ELEMENTS.length);
      expect(results.every(r => r.element)).toBe(true);
      expect(results.every(r => typeof r.isValid === 'boolean')).toBe(true);
    });

    it('should provide recommendations for failed elements', () => {
      const results = runGlassContrastValidation();
      const failedResults = results.filter(r => !r.isValid);
      
      failedResults.forEach(result => {
        expect(result.recommendation).toBeDefined();
        expect(result.recommendation).toContain('text color');
      });
    });
  });

  describe('allGlassElementsPassWCAG', () => {
    it('should return true if all elements pass WCAG AA', () => {
      const allPass = allGlassElementsPassWCAG();
      
      // This test will fail if any glass elements don't meet WCAG AA
      // If it fails, check the validation report for details
      if (!allPass) {
        const results = runGlassContrastValidation();
        const report = generateValidationReport(results);
        console.error('Glass contrast validation failed:\n', report);
      }
      
      expect(allPass).toBe(true);
    });
  });

  describe('generateValidationReport', () => {
    it('should generate a readable report', () => {
      const results = runGlassContrastValidation();
      const report = generateValidationReport(results);
      
      expect(report).toContain('Glass Element Contrast Validation Report');
      expect(report).toContain('Total Elements:');
      expect(report).toContain('Passed (WCAG AA):');
      expect(report).toContain('Failed:');
    });

    it('should include details for failed elements', () => {
      const failedElement = {
        className: 'glass-light',
        textColor: '#FFFFFF',
        backgroundColor: '#FFFFFF',
        fontSize: 16,
        location: 'Test failed element',
      };

      const result = validateGlassElement(failedElement);
      const report = generateValidationReport([result]);
      
      expect(report).toContain('Failed Elements');
      expect(report).toContain('Test failed element');
      expect(report).toContain('Recommendation:');
    });
  });
});
