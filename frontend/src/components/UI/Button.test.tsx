import React from 'react';
import { render, screen } from '@testing-library/react';
 
import Button, { ButtonProps } from './Button';

/**
 * Feature: eventbrite-ui-redesign, Property 16: Interactive elements use consistent colors
 * Feature: eventbrite-ui-redesign, Property 60: Primary buttons have identical styling
 */

describe('Button Component - Property-Based Tests', () => {
  // Helper function to extract computed styles
  const getButtonStyles = (element: HTMLElement) => {
    const computedStyle = window.getComputedStyle(element);
    return {
      backgroundColor: computedStyle.backgroundColor,
      color: computedStyle.color,
      padding: computedStyle.padding,
      borderRadius: computedStyle.borderRadius,
      fontSize: computedStyle.fontSize,
    };
  };

  // Helper to check if color is from the defined palette
  const isFromPalette = (color: string): boolean => {
    // Convert RGB to hex or check against known palette colors
    // For simplicity, we'll check if it's not empty and is a valid color format
    return color !== '' && (color.startsWith('rgb') || color.startsWith('#'));
  };

  /**
   * Property 16: Interactive elements use consistent colors
   * For any set of buttons of the same variant, all should use identical color values
   */
  test('Property 16: Buttons of the same variant have consistent colors', () => {
    type Variant = Exclude<ButtonProps['variant'], undefined>;
    const variants: Variant[] = ['primary', 'secondary', 'outline', 'ghost', 'danger'];
    const sizes: ButtonProps['size'][] = ['sm', 'md', 'lg'];
    const widths = [true, false];
    const variantClasses: Record<Variant, string[]> = {
      primary: ['bg-primary-600', 'text-white'],
      secondary: ['bg-neutral-100', 'text-neutral-900'],
      outline: ['border-2', 'border-neutral-300', 'text-neutral-700'],
      ghost: ['bg-transparent', 'text-neutral-700'],
      danger: ['bg-error', 'text-white'],
    };

    for (const variant of variants) {
      for (const size of sizes) {
        for (const fullWidth of widths) {
          const { container } = render(
            <div>
              <Button variant={variant} size={size} fullWidth={fullWidth}>Button 1</Button>
              <Button variant={variant} size={size} fullWidth={fullWidth}>Button 2</Button>
            </div>
          );

          const buttons = container.querySelectorAll('button');
          const button1 = buttons[0];
          const button2 = buttons[1];

          const expected = variantClasses[variant as Variant];
          expected.forEach((cls: string) => {
            expect(button1.className).toContain(cls);
            expect(button2.className).toContain(cls);
          });

          const button1Classes = button1.className.split(' ').sort().join(' ');
          const button2Classes = button2.className.split(' ').sort().join(' ');
          expect(button1Classes).toBe(button2Classes);
        }
      }
    }
  });

  /**
   * Property 60: Primary buttons have identical styling
   * For any primary button across all pages, the styling should be identical
   */
  test('Property 60: All primary buttons have identical styling', () => {
    const sizes: ButtonProps['size'][] = ['sm', 'md', 'lg'];
    const widths = [true, false];
    const disabledStates = [true, false];
    for (const size of sizes) {
      for (const fullWidth of widths) {
        for (const disabled of disabledStates) {
          const { container: c1 } = render(<Button variant="primary" size={size} fullWidth={fullWidth} disabled={disabled}>Primary Button 1</Button>);
          const { container: c2 } = render(<Button variant="primary" size={size} fullWidth={fullWidth} disabled={disabled}>Primary Button 2</Button>);
          const b1 = c1.querySelector('button')!;
          const b2 = c2.querySelector('button')!;
          const s1 = getButtonStyles(b1);
          const s2 = getButtonStyles(b2);
          expect(s1.backgroundColor).toBe(s2.backgroundColor);
          expect(s1.color).toBe(s2.color);
          expect(s1.padding).toBe(s2.padding);
          expect(s1.borderRadius).toBe(s2.borderRadius);
          expect(b1.className).toContain('bg-primary-600');
          expect(b1.className).toContain('text-white');
          expect(b1.className).toContain('rounded-lg');
        }
      }
    }
  });

  /**
   * Additional property: Buttons have consistent size styling
   * For any button of a given size, the padding should match the size specification
   */
  test('Property: Buttons have consistent size styling', () => {
    const variants: ButtonProps['variant'][] = ['primary', 'secondary', 'outline', 'ghost', 'danger'];
    const sizes: ButtonProps['size'][] = ['sm', 'md', 'lg'];
    for (const variant of variants) {
      for (const size of sizes) {
        const { container } = render(<Button variant={variant} size={size}>Test Button</Button>);
        const button = container.querySelector('button')!;
        if (size === 'sm') {
          expect(button.className).toContain('px-3');
          expect(button.className).toContain('py-2.5');
          expect(button.className).toContain('text-sm');
        } else if (size === 'md') {
          expect(button.className).toContain('px-4');
          expect(button.className).toContain('py-3');
          expect(button.className).toContain('text-base');
        } else if (size === 'lg') {
          expect(button.className).toContain('px-6');
          expect(button.className).toContain('py-3.5');
          expect(button.className).toContain('text-lg');
        }
      }
    }
  });

  /**
   * Additional property: Buttons have consistent transition duration
   * For any button, the transition duration should be between 100ms and 300ms
   */
  test('Property: Buttons have appropriate transition duration', () => {
    const variants: ButtonProps['variant'][] = ['primary', 'secondary', 'outline', 'ghost', 'danger'];
    const sizes: ButtonProps['size'][] = ['sm', 'md', 'lg'];
    for (const variant of variants) {
      for (const size of sizes) {
        const { container } = render(<Button variant={variant} size={size}>Test Button</Button>);
        const button = container.querySelector('button')!;
        expect(button.className).toContain('transition-all');
        expect(button.className).toContain('duration-200');
        expect(button.className).toContain('ease-in-out');
      }
    }
  });

  /**
   * Additional property: Disabled buttons have consistent styling
   * For any disabled button, it should have reduced opacity and not be clickable
   */
  test('Property: Disabled buttons have consistent styling', () => {
    const variants: ButtonProps['variant'][] = ['primary', 'secondary', 'outline', 'ghost', 'danger'];
    const sizes: ButtonProps['size'][] = ['sm', 'md', 'lg'];
    for (const variant of variants) {
      for (const size of sizes) {
        const { container } = render(<Button variant={variant} size={size} disabled>Disabled Button</Button>);
        const button = container.querySelector('button')!;
        expect(button.disabled).toBe(true);
        expect(button.className).toContain('disabled:opacity-50');
        expect(button.className).toContain('disabled:cursor-not-allowed');
      }
    }
  });

  /**
   * Additional property: Loading buttons show spinner and are disabled
   * For any loading button, it should display a spinner and be disabled
   */
  test('Property: Loading buttons show spinner and are disabled', () => {
    const variants: ButtonProps['variant'][] = ['primary', 'secondary', 'outline', 'ghost', 'danger'];
    const sizes: ButtonProps['size'][] = ['sm', 'md', 'lg'];
    for (const variant of variants) {
      for (const size of sizes) {
        const { container } = render(<Button variant={variant} size={size} loading>Loading Button</Button>);
        const button = container.querySelector('button')!;
        const spinner = container.querySelector('svg.animate-spin');
        expect(button.disabled).toBe(true);
        expect(spinner).not.toBeNull();
      }
    }
  });
});
