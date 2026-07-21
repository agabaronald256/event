import { useEffect, useState } from 'react';

/**
 * useScrollPosition Hook
 * 
 * Tracks the current scroll position with debouncing for performance.
 * Useful for implementing scroll-based effects like sticky navigation.
 * 
 * @param delay - Debounce delay in milliseconds (default: 100ms)
 * @returns Current scroll position in pixels
 * 
 * @example
 * const scrollPosition = useScrollPosition(100);
 * const isScrolled = scrollPosition > 50;
 * 
 * <nav className={isScrolled ? 'backdrop-blur-md' : ''}>
 *   Navigation
 * </nav>
 */
export function useScrollPosition(delay: number = 100): number {
  const [scrollPosition, setScrollPosition] = useState(0);

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;

    const handleScroll = () => {
      // Clear previous timeout
      clearTimeout(timeoutId);
      
      // Set new timeout to update scroll position
      timeoutId = setTimeout(() => {
        setScrollPosition(window.scrollY);
      }, delay);
    };

    // Add scroll listener with passive flag for better performance
    window.addEventListener('scroll', handleScroll, { passive: true });

    // Set initial scroll position
    setScrollPosition(window.scrollY);

    // Cleanup
    return () => {
      window.removeEventListener('scroll', handleScroll);
      clearTimeout(timeoutId);
    };
  }, [delay]);

  return scrollPosition;
}
