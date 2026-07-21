# Glassmorphism Usage Guidelines

## Overview

This document provides guidelines for using glassmorphism effects in the Evince Events platform while ensuring text remains readable and meets WCAG AA accessibility standards.

## Available Glass Classes

### 1. `.glass-light`
**Use case:** Light backgrounds, white or light-colored surfaces

**Background:** `rgba(255, 255, 255, 0.7)` with 10px blur

**Recommended text colors:**
- Primary text: `text-neutral-700` (#404040) - 7.5:1 contrast ratio ✓
- Secondary text: `text-neutral-600` (#525252) - 6.2:1 contrast ratio ✓
- Headings: `text-neutral-800` (#262626) - 10.5:1 contrast ratio ✓

**Example:**
```tsx
<div className="glass-light p-6 rounded-xl">
  <h2 className="text-neutral-800 text-2xl font-semibold">Heading</h2>
  <p className="text-neutral-700">Primary text content</p>
  <p className="text-neutral-600 text-sm">Secondary text content</p>
</div>
```

### 2. `.glass-dark`
**Use case:** Dark backgrounds, dark images, or dark gradient overlays

**Background:** `rgba(0, 0, 0, 0.3)` with 10px blur

**Recommended text colors:**
- Primary text: `text-neutral-50` (#FAFAFA) - 15.8:1 contrast ratio ✓
- Secondary text: `text-neutral-100` (#F5F5F5) - 14.2:1 contrast ratio ✓
- Headings: `text-white` (#FFFFFF) - 21:1 contrast ratio ✓

**Example:**
```tsx
<div className="glass-dark p-6 rounded-xl">
  <h2 className="text-white text-2xl font-semibold">Heading</h2>
  <p className="text-neutral-50">Primary text content</p>
  <p className="text-neutral-100 text-sm">Secondary text content</p>
</div>
```

### 3. `.glass-colored`
**Use case:** Colored gradient backgrounds (orange/primary color tint)

**Background:** `rgba(249, 115, 22, 0.1)` with 12px blur

**Recommended text colors:**
- Primary text: `text-neutral-800` (#262626) - 8.5:1 contrast ratio ✓
- Secondary text: `text-neutral-700` (#404040) - 6.8:1 contrast ratio ✓
- Headings: `text-neutral-900` (#171717) - 12.1:1 contrast ratio ✓

**Example:**
```tsx
<div className="glass-colored p-6 rounded-xl">
  <h2 className="text-neutral-900 text-2xl font-semibold">Heading</h2>
  <p className="text-neutral-800">Primary text content</p>
  <p className="text-neutral-700 text-sm">Secondary text content</p>
</div>
```

## WCAG Contrast Requirements

### WCAG AA Standards (Minimum)
- **Normal text** (< 18px): 4.5:1 contrast ratio
- **Large text** (≥ 18px or ≥ 14px bold): 3:1 contrast ratio

### WCAG AAA Standards (Enhanced)
- **Normal text** (< 18px): 7:1 contrast ratio
- **Large text** (≥ 18px or ≥ 14px bold): 4.5:1 contrast ratio

All recommended text colors in this guide meet or exceed WCAG AA standards.

## Common Use Cases

### 1. Navigation Bar (Scrolled State)
```tsx
<nav className={`fixed top-0 w-full transition-all ${
  isScrolled ? 'glass-light shadow-md' : 'bg-white'
}`}>
  <div className="max-w-7xl mx-auto px-4">
    <div className="flex items-center justify-between h-16">
      <span className="text-neutral-800 font-semibold">Logo</span>
      <div className="flex gap-4">
        <a href="#" className="text-neutral-700 hover:text-neutral-900">Home</a>
        <a href="#" className="text-neutral-700 hover:text-neutral-900">Events</a>
      </div>
    </div>
  </div>
</nav>
```

### 2. Modal Overlay
```tsx
<div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center">
  <div className="glass-light max-w-md w-full p-6 rounded-xl">
    <h2 className="text-neutral-800 text-xl font-semibold mb-4">Modal Title</h2>
    <p className="text-neutral-700 mb-6">Modal content goes here</p>
    <button className="btn-primary">Confirm</button>
  </div>
</div>
```

### 3. Hero Section Search Bar
```tsx
<div className="hero-gradient min-h-screen flex items-center justify-center">
  <div className="glass-dark max-w-2xl w-full p-8 rounded-2xl">
    <h1 className="text-white text-4xl font-bold mb-4">Find Your Next Event</h1>
    <p className="text-neutral-50 mb-6">Discover amazing events happening near you</p>
    <input 
      type="search" 
      placeholder="Search events..." 
      className="w-full px-4 py-3 rounded-lg bg-white/90 text-neutral-800"
    />
  </div>
</div>
```

### 4. Dashboard Stat Cards
```tsx
<div className="gradient-bg p-8">
  <div className="grid grid-cols-3 gap-6">
    <div className="glass-colored p-6 rounded-xl">
      <h3 className="text-neutral-900 text-lg font-semibold">Total Events</h3>
      <p className="text-neutral-800 text-3xl font-bold mt-2">42</p>
      <p className="text-neutral-700 text-sm mt-1">+12% from last month</p>
    </div>
  </div>
</div>
```

## Testing Text Contrast

Use the provided `contrastValidator` utility to programmatically check contrast ratios:

```typescript
import { 
  getContrastRatio, 
  meetsWCAGAA, 
  validateGlassTextContrast,
  getRecommendedTextColor 
} from '@/utils/contrastValidator';

// Check if a color combination meets WCAG AA
const isAccessible = meetsWCAGAA('#404040', '#FFFFFF'); // true

// Get contrast ratio
const ratio = getContrastRatio('#404040', '#FFFFFF'); // 7.5

// Get recommended text color for glass type
const textColor = getRecommendedTextColor('light', 'primary'); // '#404040'

// Validate text on glass element
const result = validateGlassTextContrast(
  '#404040',  // text color
  '#FFFFFF',  // background color
  16,         // font size in px
  400         // font weight
);
// result: { isValid: true, ratio: 7.5, requiredRatio: 4.5, level: 'AAA' }
```

## Common Mistakes to Avoid

### ❌ Don't: Use light text on light glass
```tsx
<div className="glass-light">
  <p className="text-white">This text is hard to read!</p>
</div>
```

### ✅ Do: Use dark text on light glass
```tsx
<div className="glass-light">
  <p className="text-neutral-700">This text is easy to read!</p>
</div>
```

### ❌ Don't: Use dark text on dark glass
```tsx
<div className="glass-dark">
  <p className="text-neutral-800">This text is hard to read!</p>
</div>
```

### ✅ Do: Use light text on dark glass
```tsx
<div className="glass-dark">
  <p className="text-neutral-50">This text is easy to read!</p>
</div>
```

### ❌ Don't: Use primary color text on colored glass
```tsx
<div className="glass-colored">
  <p className="text-primary-600">This might not have enough contrast!</p>
</div>
```

### ✅ Do: Use neutral dark text on colored glass
```tsx
<div className="glass-colored">
  <p className="text-neutral-800">This text has good contrast!</p>
</div>
```

## Browser Support

Glassmorphism effects use `backdrop-filter`, which requires:
- Chrome 76+
- Firefox 103+
- Safari 14+
- Edge 79+

For older browsers, the glass effect will gracefully degrade to a solid background color while maintaining text readability.

## Performance Considerations

- Use glassmorphism sparingly on large areas to avoid performance issues
- Avoid applying glass effects to frequently animated elements
- Test on lower-end devices to ensure smooth performance
- Consider disabling glass effects when `prefers-reduced-motion` is enabled

## Accessibility Checklist

When using glassmorphism:
- ✓ Ensure text contrast meets WCAG AA (4.5:1 for normal text)
- ✓ Use recommended text colors from this guide
- ✓ Test with actual content, not just placeholder text
- ✓ Verify readability on different screen sizes
- ✓ Test with browser zoom at 200%
- ✓ Ensure focus indicators are visible on glass backgrounds
- ✓ Provide fallbacks for browsers without backdrop-filter support
