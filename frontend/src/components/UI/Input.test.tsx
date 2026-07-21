import React from 'react';
import { render } from '@testing-library/react';
import Input, { InputProps } from './Input';

/**
 * Feature: eventbrite-ui-redesign, Property 38: Input fields have consistent styling
 * Feature: eventbrite-ui-redesign, Property 61: Input fields are consistent everywhere
 */

describe('Input Component - Property-Based Tests', () => {
  /**
   * Property 38: Input fields have consistent styling
   * For any input field, it should have defined border, padding (px-4 py-2.5), and focus ring styles
   */
  test('Property 38: Input fields have consistent styling', () => {
    const types: InputProps['type'][] = ['text', 'email', 'password', 'number', 'search'];
    const labels: (string | undefined)[] = [undefined, 'Label'];
    const errors: (string | undefined)[] = [undefined, 'Error'];
    const disabledStates = [true, false];
    for (const type of types) {
      for (const label of labels) {
        for (const error of errors) {
          for (const disabled of disabledStates) {
            const { container } = render(<Input type={type} label={label} error={error} disabled={disabled} placeholder="Test input" />);
            const input = container.querySelector('input')!;
            expect(input.className).toContain('w-full');
            expect(input.className).toContain('px-4');
            expect(input.className).toContain('py-2.5');
            expect(input.className).toContain('border');
            expect(input.className).toContain('rounded-lg');
            expect(input.className).toContain('text-base');
            expect(input.className).toContain('transition-all');
            expect(input.className).toContain('duration-200');
            expect(input.className).toContain('focus:outline-none');
            expect(input.className).toContain('focus:ring-2');
          }
        }
      }
    }
  });

  /**
   * Property 61: Input fields are consistent everywhere
   * For any input field across all pages, the border, padding, focus states, and font styling should be identical
   */
  test('Property 61: Input fields are consistent everywhere', () => {
    const types: InputProps['type'][] = ['text', 'email', 'password', 'number', 'search'];
    const labels: (string | undefined)[] = [undefined, 'Label'];
    const disabledStates = [true, false];
    for (const type of types) {
      for (const label of labels) {
        for (const disabled of disabledStates) {
          const { container: c1 } = render(<Input type={type} label={label} disabled={disabled} placeholder="Input 1" />);
          const { container: c2 } = render(<Input type={type} label={label} disabled={disabled} placeholder="Input 2" />);
          const input1 = c1.querySelector('input')!;
          const input2 = c2.querySelector('input')!;
          const getRelevantClasses = (className: string) => className.split(' ').filter(c => c.trim()).sort().join(' ');
          const input1Classes = getRelevantClasses(input1.className);
          const input2Classes = getRelevantClasses(input2.className);
          expect(input1Classes).toBe(input2Classes);
          expect(input1.className).toContain('px-4');
          expect(input1.className).toContain('py-2.5');
          expect(input2.className).toContain('px-4');
          expect(input2.className).toContain('py-2.5');
          expect(input1.className).toContain('rounded-lg');
          expect(input2.className).toContain('rounded-lg');
        }
      }
    }
  });

  /**
   * Additional property: Input focus states are consistent
   * For any input field, focus states should include ring and border color changes
   */
  test('Property: Input focus states are consistent', () => {
    const types: InputProps['type'][] = ['text', 'email', 'password', 'number', 'search'];
    const errors: (string | undefined)[] = [undefined, 'Error'];
    for (const type of types) {
      for (const error of errors) {
        const { container } = render(<Input type={type} error={error} placeholder="Test input" />);
        const input = container.querySelector('input')!;
        expect(input.className).toContain('focus:ring-2');
        if (error) {
          expect(input.className).toContain('border-error');
          expect(input.className).toContain('focus:ring-error');
          expect(input.className).toContain('focus:border-error');
        } else {
          expect(input.className).toContain('border-neutral-300');
          expect(input.className).toContain('focus:ring-primary-500');
          expect(input.className).toContain('focus:border-primary-500');
        }
      }
    }
  });

  /**
   * Additional property: Input with icon has correct padding
   * For any input with an icon, it should have left padding to accommodate the icon
   */
  test('Property: Input with icon has correct padding', () => {
    const types: InputProps['type'][] = ['text', 'email', 'password', 'number', 'search'];
    for (const type of types) {
      const { container } = render(<Input type={type} icon={<span>🔍</span>} placeholder="Test input" />);
      const input = container.querySelector('input')!;
      const iconContainer = container.querySelector('.absolute');
      expect(input.className).toContain('pl-10');
      expect(iconContainer).not.toBeNull();
      expect(iconContainer?.className).toContain('absolute');
      expect(iconContainer?.className).toContain('left-3');
    }
  });

  /**
   * Additional property: Input without icon has standard padding
   * For any input without an icon, it should not have extra left padding
   */
  test('Property: Input without icon has standard padding', () => {
    const types: InputProps['type'][] = ['text', 'email', 'password', 'number', 'search'];
    for (const type of types) {
      const { container } = render(<Input type={type} placeholder="Test input" />);
      const input = container.querySelector('input')!;
      const iconContainer = container.querySelector('.absolute');
      expect(input.className).not.toContain('pl-10');
      expect(iconContainer).toBeNull();
    }
  });

  /**
   * Additional property: Disabled inputs have consistent styling
   * For any disabled input, it should have reduced opacity and disabled cursor
   */
  test('Property: Disabled inputs have consistent styling', () => {
    const types: InputProps['type'][] = ['text', 'email', 'password', 'number', 'search'];
    for (const type of types) {
      const { container } = render(<Input type={type} disabled placeholder="Test input" />);
      const input = container.querySelector('input')!;
      expect(input.disabled).toBe(true);
      expect(input.className).toContain('bg-neutral-100');
      expect(input.className).toContain('cursor-not-allowed');
      expect(input.className).toContain('opacity-60');
    }
  });

  /**
   * Additional property: Error messages are positioned correctly
   * For any input with an error, the error message should appear below the input
   */
  test('Property: Error messages are positioned correctly', () => {
    const types: InputProps['type'][] = ['text', 'email', 'password', 'number', 'search'];
    const errorMessage = 'Required';
    for (const type of types) {
      const { container } = render(<Input type={type} error={errorMessage} id="test-input" placeholder="Test input" />);
      const input = container.querySelector('input')!;
      const errorElement = container.querySelector('p[role="alert"]');
      expect(errorElement).not.toBeNull();
      expect(errorElement?.textContent).toBe(errorMessage);
      expect(errorElement?.className).toContain('mt-1.5');
      expect(errorElement?.className).toContain('text-sm');
      expect(errorElement?.className).toContain('text-error');
      expect(input.getAttribute('aria-invalid')).toBe('true');
      expect(input.getAttribute('aria-describedby')).toBe('test-input-error');
    }
  });

  /**
   * Additional property: Labels are positioned correctly
   * For any input with a label, the label should appear above the input
   */
  test('Property: Labels are positioned correctly', () => {
    const types: InputProps['type'][] = ['text', 'email', 'password', 'number', 'search'];
    const labelText = 'Label';
    for (const type of types) {
      const { container } = render(<Input type={type} label={labelText} placeholder="Test input" />);
      const label = container.querySelector('label');
      expect(label).not.toBeNull();
      expect(label?.textContent).toBe(labelText);
      expect(label?.className).toContain('block');
      expect(label?.className).toContain('text-sm');
      expect(label?.className).toContain('font-medium');
      expect(label?.className).toContain('text-neutral-700');
      expect(label?.className).toContain('mb-1.5');
    }
  });
});
