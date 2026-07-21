# Design System Documentation

## Overview

This design system provides a comprehensive set of design tokens, components, and utilities for building a consistent, modern UI across the Evince Events platform.

## Design Tokens

### Colors

#### Primary Colors (Orange)
- `primary-50` to `primary-900`: Main brand colors
- Primary action color: `primary-600` (#EA580C)
- Hover state: `primary-700` (#C2410C)

#### Neutral Colors
- `neutral-50` to `neutral-900`: Grayscale palette
- Background: `neutral-50` (#FAFAFA)
- Body text: `neutral-600` (#525252)
- Headings: `neutral-700` to `neutral-900`

#### Semantic Colors
- Success: `#10B981` (Green)
- Warning: `#F59E0B` (Amber)
- Error: `#EF4444` (Red)
- Info: `#3B82F6` (Blue)

### Typography

#### Font Families
- Sans: `Inter, system-ui, -apple-system, sans-serif`
- Display: `Inter, system-ui, sans-serif`

#### Font Sizes
- `xs`: 12px
- `sm`: 14px
- `base`: 16px (minimum for body text)
- `lg`: 18px
- `xl`: 20px
- `2xl`: 24px
- `3xl`: 30px
- `4xl`: 36px
- `5xl`: 48px

#### Font Weights
- Normal: 400
- Medium: 500
- Semibold: 600
- Bold: 700

#### Line Heights
- Tight: 1.25
- Normal: 1.5 (default for body text)
- Relaxed: 1.75

### Spacing

Uses a consistent scale from 0 to 24:
- `0`: 0
- `1`: 4px
- `2`: 8px (minimum spacing between elements)
- `3`: 12px
- `4`: 16px
- `5`: 20px
- `6`: 24px
- `8`: 32px (minimum vertical section spacing)
- `10`: 40px
- `12`: 48px
- `16`: 64px
- `20`: 80px
- `24`: 96px

### Border Radius

- `none`: 0
- `sm`: 4px
- `base`: 8px
- `md`: 12px
- `lg`: 16px (default for cards and buttons)
- `xl`: 24px (default for large cards)
- `2xl`: 32px
- `full`: 9999px (for circular elements)

### Shadows

- `sm`: Subtle shadow for small elements
- `base`: Default shadow for cards
- `md`: Medium shadow for elevated elements
- `lg`: Large shadow for hover states
- `xl`: Extra large shadow for modals

### Transitions

- Fast: 150ms (for small interactions)
- Base: 200ms (default for most transitions)
- Slow: 300ms (for complex animations)
- Timing: `cubic-bezier(0.4, 0, 0.2, 1)` (ease-in-out)

## Glassmorphism Effects

### CSS Variables

```css
--glass-light-bg: rgba(255, 255, 255, 0.7)
--glass-light-border: rgba(255, 255, 255, 0.2)
--glass-light-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.1)
--glass-blur: 10px
--glass-blur-strong: 12px

--glass-dark-bg: rgba(0, 0, 0, 0.3)
--glass-dark-border: rgba(255, 255, 255, 0.1)
--glass-dark-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.3)

--glass-colored-bg: rgba(249, 115, 22, 0.1)
--glass-colored-border: rgba(249, 115, 22, 0.2)
--glass-colored-shadow: 0 8px 32px 0 rgba(249, 115, 22, 0.1)
```

### Utility Classes

- `.glass-light`: Light glassmorphism effect (for light backgrounds)
- `.glass-dark`: Dark glassmorphism effect (for dark backgrounds)
- `.glass-colored`: Colored glassmorphism effect (for gradient backgrounds)
- `.glass-effect`: Alias for `.glass-light`

### Usage

Apply glassmorphism to:
- Modal overlays
- Sticky navigation bars when scrolled
- Floating action buttons
- Hero section search bars
- Dashboard stat cards on gradient backgrounds

## Component Styles

### Buttons

#### Classes
- `.btn-primary`: Primary action button (orange)
- `.btn-secondary`: Secondary button (neutral gray)
- `.btn-outline`: Outline button
- `.btn-ghost`: Ghost button (transparent)
- `.btn-danger`: Danger/delete button (red)

#### Tailwind Usage
```tsx
<button className="bg-primary-600 hover:bg-primary-700 text-white font-medium py-2 px-4 rounded-lg transition-all duration-200">
  Primary Button
</button>
```

### Cards

#### Classes
- `.card`: Default card with base shadow
- `.card-elevated`: Card with medium shadow
- `.card-glass`: Card with glassmorphism effect
- `.card-hover`: Card with hover animation

#### Tailwind Usage
```tsx
<div className="bg-white rounded-xl shadow-base p-6">
  Card content
</div>
```

### Inputs

#### Classes
- `.input-field`: Standard input field
- `.form-input`: Form input with focus states
- `.form-select`: Select dropdown
- `.form-button`: Form submit button

#### Tailwind Usage
```tsx
<input 
  className="w-full px-4 py-2.5 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
  type="text"
/>
```

### Event Cards

#### Classes
- `.event-card`: Event card container
- `.event-image`: Event image container

#### Features
- Consistent aspect ratio (16:9)
- Hover effects with shadow and border changes
- Responsive layout (vertical on mobile, horizontal on tablet+)

## Responsive Design

### Breakpoints

- `sm`: 640px (mobile landscape, small tablets)
- `md`: 768px (tablets)
- `lg`: 1024px (laptops)
- `xl`: 1280px (desktops)
- `2xl`: 1536px (large desktops)

### Mobile-First Approach

Always design for mobile first, then add responsive classes:

```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  {/* Content */}
</div>
```

## Accessibility

### Color Contrast

All text/background combinations meet WCAG AA standards (4.5:1 ratio for normal text, 3:1 for large text).

### Focus States

All interactive elements have visible focus indicators using `focus:ring-2 focus:ring-primary-500`.

### Touch Targets

Minimum touch target size: 44x44px on mobile devices.

### Reduced Motion

Support for `prefers-reduced-motion` media query to disable or reduce animations.

## Theme Provider

Use the `ThemeProvider` component to access theme values programmatically:

```tsx
import { ThemeProvider, useTheme } from './contexts/ThemeContext';

function App() {
  return (
    <ThemeProvider>
      <YourApp />
    </ThemeProvider>
  );
}

function Component() {
  const { theme } = useTheme();
  // Access theme.colors, theme.spacing, etc.
}
```

## Best Practices

1. **Consistency**: Always use design tokens instead of hardcoded values
2. **Spacing**: Use the spacing scale for all padding and margins
3. **Colors**: Use semantic colors for status indicators
4. **Typography**: Maintain hierarchy with proper heading sizes
5. **Transitions**: Keep animations subtle and purposeful (150-300ms)
6. **Glassmorphism**: Use sparingly for depth and visual interest
7. **Accessibility**: Always check color contrast and keyboard navigation
8. **Mobile**: Design mobile-first, then enhance for larger screens

## Migration Guide

When updating existing components:

1. Replace old color values with new primary/neutral palette
2. Update border-radius to use new scale (lg, xl, 2xl)
3. Replace hardcoded spacing with Tailwind spacing classes
4. Update transitions to use consistent durations (150ms, 200ms, 300ms)
5. Apply glassmorphism effects where appropriate
6. Ensure all interactive elements have proper focus states
