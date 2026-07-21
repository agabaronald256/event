import React from 'react';
import { render } from '@testing-library/react';
 
import Card, { CardProps } from './Card';

/**
 * Feature: eventbrite-ui-redesign, Property 23: Border radius values are consistent
 * Feature: eventbrite-ui-redesign, Property 63: Cards have consistent styling
 */

describe('Card Component - Property-Based Tests', () => {
  /**
   * Property 23: Border radius values are consistent
   * For any card or container element, the border-radius should be from the defined border radius scale
   */
  test('Property 23: Cards have consistent border radius', () => {
    const variants: CardProps['variant'][] = ['default', 'elevated', 'glass'];
    const paddings: CardProps['padding'][] = ['none', 'sm', 'md', 'lg'];
    const hovers = [true, false];
    for (const variant of variants) {
      for (const padding of paddings) {
        for (const hoverable of hovers) {
          const { container } = render(<Card variant={variant} padding={padding} hoverable={hoverable}>Test Card Content</Card>);
          const card = container.querySelector('div')!;
          expect(card.className).toContain('rounded-xl');
        }
      }
    }
  });

  /**
   * Property 63: Cards have consistent styling
   * For any card component across all pages, the border-radius, box-shadow, and padding should be identical
   */
  test('Property 63: Cards have consistent styling across instances', () => {
    const variants: CardProps['variant'][] = ['default', 'elevated', 'glass'];
    const paddings: CardProps['padding'][] = ['none', 'sm', 'md', 'lg'];
    const hovers = [true, false];
    for (const variant of variants) {
      for (const padding of paddings) {
        for (const hoverable of hovers) {
          const { container: c1 } = render(<Card variant={variant} padding={padding} hoverable={hoverable}>Card 1</Card>);
          const { container: c2 } = render(<Card variant={variant} padding={padding} hoverable={hoverable}>Card 2</Card>);
          const card1 = c1.querySelector('div')!;
          const card2 = c2.querySelector('div')!;
          const card1Classes = card1.className.split(' ').filter(c => c.trim()).sort().join(' ');
          const card2Classes = card2.className.split(' ').filter(c => c.trim()).sort().join(' ');
          expect(card1Classes).toBe(card2Classes);
          expect(card1.className).toContain('rounded-xl');
          expect(card2.className).toContain('rounded-xl');
        }
      }
    }
  });

  /**
   * Additional property: Card variants have correct styling
   * For any card variant, it should have the appropriate background, border, and shadow classes
   */
  test('Property: Card variants have correct styling', () => {
    const variants: CardProps['variant'][] = ['default', 'elevated', 'glass'];
    const paddings: CardProps['padding'][] = ['none', 'sm', 'md', 'lg'];
    for (const variant of variants) {
      for (const padding of paddings) {
        const { container } = render(<Card variant={variant} padding={padding}>Test Card</Card>);
        const card = container.querySelector('div')!;
        if (variant === 'default') {
          expect(card.className).toContain('bg-white');
          expect(card.className).toContain('border');
          expect(card.className).toContain('border-neutral-200');
        } else if (variant === 'elevated') {
          expect(card.className).toContain('bg-white');
          expect(card.className).toContain('shadow-md');
        } else if (variant === 'glass') {
          expect(card.className).toContain('backdrop-blur-lg');
          expect(card.className).toContain('bg-white/70');
          expect(card.className).toContain('border-white/20');
        }
      }
    }
  });

  /**
   * Additional property: Card padding is consistent
   * For any card with a given padding option, it should have the correct padding classes
   */
  test('Property: Card padding is consistent', () => {
    const variants: CardProps['variant'][] = ['default', 'elevated', 'glass'];
    const paddings: CardProps['padding'][] = ['none', 'sm', 'md', 'lg'];
    for (const variant of variants) {
      for (const padding of paddings) {
        const { container } = render(<Card variant={variant} padding={padding}>Test Card</Card>);
        const card = container.querySelector('div')!;
        if (padding === 'none') {
          expect(card.className).not.toContain('p-4');
          expect(card.className).not.toContain('p-6');
          expect(card.className).not.toContain('p-8');
        } else if (padding === 'sm') {
          expect(card.className).toContain('p-4');
        } else if (padding === 'md') {
          expect(card.className).toContain('p-6');
        } else if (padding === 'lg') {
          expect(card.className).toContain('p-8');
        }
      }
    }
  });

  /**
   * Additional property: Hoverable cards have transition and hover effects
   * For any hoverable card, it should have transition and hover classes
   */
  test('Property: Hoverable cards have transition and hover effects', () => {
    const variants: CardProps['variant'][] = ['default', 'elevated', 'glass'];
    const paddings: CardProps['padding'][] = ['none', 'sm', 'md', 'lg'];
    for (const variant of variants) {
      for (const padding of paddings) {
        const { container } = render(<Card variant={variant} padding={padding} hoverable>Test Card</Card>);
        const card = container.querySelector('div')!;
        expect(card.className).toContain('transition-all');
        expect(card.className).toContain('duration-200');
        expect(card.className).toContain('hover:shadow-lg');
        expect(card.className).toContain('hover:border-neutral-300');
        expect(card.className).toContain('hover:-translate-y-1');
        expect(card.className).toContain('cursor-pointer');
      }
    }
  });

  /**
   * Additional property: Non-hoverable cards don't have hover effects
   * For any non-hoverable card, it should not have hover effect classes
   */
  test('Property: Non-hoverable cards do not have hover effects', () => {
    const variants: CardProps['variant'][] = ['default', 'elevated', 'glass'];
    const paddings: CardProps['padding'][] = ['none', 'sm', 'md', 'lg'];
    for (const variant of variants) {
      for (const padding of paddings) {
        const { container } = render(<Card variant={variant} padding={padding} hoverable={false}>Test Card</Card>);
        const card = container.querySelector('div')!;
        expect(card.className).not.toContain('hover:shadow-lg');
        expect(card.className).not.toContain('cursor-pointer');
      }
    }
  });
});
