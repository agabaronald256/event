# Scroll Detection Implementation Guide

## Overview

This guide explains the scroll detection system implemented for the Evince Events platform. The system provides optimized scroll tracking with debouncing and performance optimizations.

## Custom Hooks

### 1. `useScrollDetection`

Detects when the user has scrolled past a specified threshold.

**Features:**
- Debounced updates for better performance
- Uses `requestAnimationFrame` for smooth updates
- Passive event listeners for improved scroll performance
- Proper cleanup to prevent memory leaks
- Returns both scroll state and current scroll position

**Usage:**

```typescript
import { useScrollDetection } from '@/hooks/useScrollDetection';

function MyComponent() {
  const { isScrolled, scrollY } = useScrollDetection(10);
  
  return (
    <nav className={isScrolled ? 'glass-light shadow-md' : 'bg-white'}>
      {/* Navigation content */}
    </nav>
  );
}
```

**Parameters:**
- `threshold` (number, default: 10): Scroll position in pixels at which `isScrolled` becomes true
- `debounceMs` (number, default: 10): Debounce delay in milliseconds

**Returns:**
- `isScrolled` (boolean): Whether scroll position is past the threshold
- `scrollY` (number): Current vertical scroll position in pixels

### 2. `useScrollDirection`

Tracks the direction of user scrolling (up or down).

**Features:**
- Detects scroll direction with configurable threshold
- Tracks whether user is actively scrolling
- Optimized with `requestAnimationFrame`
- Useful for hiding/showing navigation on scroll

**Usage:**

```typescript
import { useScrollDirection } from '@/hooks/useScrollDetection';

function HideOnScrollNav() {
  const { scrollDirection, isScrolling } = useScrollDirection(10);
  
  return (
    <nav 
      className={`
        transition-transform duration-300
        ${scrollDirection === 'down' ? '-translate-y-full' : 'translate-y-0'}
      `}
    >
      {/* Navigation content */}
    </nav>
  );
}
```

**Parameters:**
- `threshold` (number, default: 10): Minimum scroll distance to trigger direction change

**Returns:**
- `scrollDirection` ('up' | 'down' | null): Current scroll direction
- `isScrolling` (boolean): Whether user is currently scrolling

### 3. `useIntersectionObserver`

Detects when an element enters or exits the viewport.

**Features:**
- Uses Intersection Observer API
- Useful for lazy loading and scroll animations
- Configurable intersection options
- Automatic cleanup

**Usage:**

```typescript
import { useIntersectionObserver } from '@/hooks/useScrollDetection';

function FadeInOnScroll() {
  const [ref, isVisible] = useIntersectionObserver({ threshold: 0.5 });
  
  return (
    <div 
      ref={ref}
      className={`
        transition-opacity duration-500
        ${isVisible ? 'opacity-100' : 'opacity-0'}
      `}
    >
      Content that fades in when 50% visible
    </div>
  );
}
```

**Parameters:**
- `options` (IntersectionObserverInit): Intersection Observer configuration

**Returns:**
- `[ref, isIntersecting]`: Tuple of ref to attach and visibility boolean

## Implementation in Navbar

The main navigation bar uses `useScrollDetection` to apply glassmorphism effects when scrolled:

```typescript
// frontend/src/components/Layout/Navbar.tsx
import { useScrollDetection } from '../../hooks/useScrollDetection';

const Navbar: React.FC = () => {
  const { isScrolled } = useScrollDetection(10);
  
  return (
    <nav 
      className={`
        sticky top-0 z-50 transition-all duration-200
        ${isScrolled 
          ? 'backdrop-blur-lg bg-white/90 shadow-sm border-b border-neutral-200' 
          : 'bg-white border-b border-neutral-200'
        }
      `}
    >
      {/* Navigation content */}
    </nav>
  );
};
```

**Behavior:**
- **Not scrolled (scrollY ≤ 10px)**: Solid white background
- **Scrolled (scrollY > 10px)**: Glassmorphism effect with backdrop blur and transparency

## Performance Optimizations

### 1. Debouncing
State updates are debounced to reduce unnecessary re-renders:
```typescript
timeoutRef.current = setTimeout(() => {
  setIsScrolled(currentScrollY > threshold);
}, debounceMs);
```

### 2. RequestAnimationFrame
Scroll position updates use `requestAnimationFrame` for smooth, optimized updates:
```typescript
rafRef.current = requestAnimationFrame(() => {
  const currentScrollY = window.scrollY;
  setScrollY(currentScrollY);
});
```

### 3. Passive Event Listeners
Scroll listeners use the `passive` flag to improve scroll performance:
```typescript
window.addEventListener('scroll', handleScroll, { passive: true });
```

### 4. Proper Cleanup
All hooks properly clean up event listeners, timeouts, and animation frames:
```typescript
return () => {
  window.removeEventListener('scroll', handleScroll);
  if (timeoutRef.current) clearTimeout(timeoutRef.current);
  if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
};
```

## Common Use Cases

### 1. Sticky Navigation with Glass Effect
```typescript
const { isScrolled } = useScrollDetection(10);

<nav className={isScrolled ? 'glass-light' : 'bg-white'}>
  {/* Content */}
</nav>
```

### 2. Hide Navigation on Scroll Down
```typescript
const { scrollDirection } = useScrollDirection();

<nav className={scrollDirection === 'down' ? 'hidden' : 'block'}>
  {/* Content */}
</nav>
```

### 3. Fade In Elements on Scroll
```typescript
const [ref, isVisible] = useIntersectionObserver({ threshold: 0.3 });

<div ref={ref} className={isVisible ? 'fade-in' : 'opacity-0'}>
  {/* Content */}
</div>
```

### 4. Parallax Effect
```typescript
const { scrollY } = useScrollDetection();

<div style={{ transform: `translateY(${scrollY * 0.5}px)` }}>
  {/* Parallax content */}
</div>
```

### 5. Progress Indicator
```typescript
const { scrollY } = useScrollDetection();
const documentHeight = document.documentElement.scrollHeight - window.innerHeight;
const scrollProgress = (scrollY / documentHeight) * 100;

<div 
  className="fixed top-0 left-0 h-1 bg-primary-600"
  style={{ width: `${scrollProgress}%` }}
/>
```

## Browser Support

All hooks use standard Web APIs with excellent browser support:
- **Scroll Events**: All modern browsers
- **RequestAnimationFrame**: All modern browsers
- **Intersection Observer**: Chrome 51+, Firefox 55+, Safari 12.1+, Edge 15+

For older browsers, consider using a polyfill for Intersection Observer.

## Testing

### Unit Testing
```typescript
import { renderHook } from '@testing-library/react-hooks';
import { useScrollDetection } from '@/hooks/useScrollDetection';

test('detects scroll past threshold', () => {
  const { result } = renderHook(() => useScrollDetection(100));
  
  // Simulate scroll
  window.scrollY = 150;
  window.dispatchEvent(new Event('scroll'));
  
  expect(result.current.isScrolled).toBe(true);
});
```

### Integration Testing
Test the Navbar component to ensure glassmorphism is applied when scrolled:
```typescript
import { render, screen } from '@testing-library/react';
import Navbar from '@/components/Layout/Navbar';

test('applies glass effect when scrolled', () => {
  render(<Navbar />);
  
  // Simulate scroll
  window.scrollY = 50;
  window.dispatchEvent(new Event('scroll'));
  
  const nav = screen.getByRole('navigation');
  expect(nav).toHaveClass('backdrop-blur-lg');
});
```

## Best Practices

1. **Choose appropriate thresholds**: Use 10-20px for navigation bars, higher values for other effects
2. **Use debouncing**: Keep debounce delays low (10-50ms) for responsive feel
3. **Combine with CSS transitions**: Use CSS transitions for smooth visual changes
4. **Test on mobile**: Ensure scroll detection works well on touch devices
5. **Consider reduced motion**: Respect `prefers-reduced-motion` user preference
6. **Avoid expensive operations**: Don't trigger heavy computations on every scroll event

## Troubleshooting

### Issue: Scroll detection not working
**Solution:** Ensure the component using the hook is mounted and the window object is available.

### Issue: Performance issues on scroll
**Solution:** Increase debounce delay or reduce the frequency of state updates.

### Issue: Glass effect flickering
**Solution:** Ensure CSS transitions are applied and debounce delay is appropriate.

### Issue: Memory leaks
**Solution:** Verify that cleanup functions are properly removing event listeners and clearing timeouts.

## Future Enhancements

Potential improvements to the scroll detection system:
- Add scroll velocity tracking
- Implement scroll snap detection
- Add horizontal scroll detection
- Create scroll-triggered animation sequences
- Add scroll position persistence across page navigations
