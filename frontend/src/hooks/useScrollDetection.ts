import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * Custom hook for detecting scroll position
 * 
 * This hook provides optimized scroll detection with debouncing to improve performance.
 * It tracks whether the user has scrolled past a specified threshold.
 * 
 * @param threshold - The scroll position (in pixels) at which isScrolled becomes true (default: 10)
 * @param debounceMs - Debounce delay in milliseconds (default: 10)
 * @returns Object containing isScrolled state and current scrollY position
 * 
 * @example
 * ```tsx
 * const { isScrolled, scrollY } = useScrollDetection(50);
 * 
 * return (
 *   <nav className={isScrolled ? 'glass-light' : 'bg-white'}>
 *     Navigation content
 *   </nav>
 * );
 * ```
 */

interface UseScrollDetectionReturn {
  /** Whether the scroll position is past the threshold */
  isScrolled: boolean;
  /** Current vertical scroll position in pixels */
  scrollY: number;
}

export function useScrollDetection(
  threshold: number = 10,
  debounceMs: number = 10
): UseScrollDetectionReturn {
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const rafRef = useRef<number | null>(null);

  const handleScroll = useCallback(() => {
    // Cancel any pending animation frame
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
    }

    // Use requestAnimationFrame for smooth updates
    rafRef.current = requestAnimationFrame(() => {
      const currentScrollY = window.scrollY;
      setScrollY(currentScrollY);

      // Clear existing timeout
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      // Debounce the isScrolled state update
      timeoutRef.current = setTimeout(() => {
        setIsScrolled(currentScrollY > threshold);
      }, debounceMs);
    });
  }, [threshold, debounceMs]);

  useEffect(() => {
    // Set initial scroll position
    setScrollY(window.scrollY);
    setIsScrolled(window.scrollY > threshold);

    // Add scroll event listener with passive flag for better performance
    window.addEventListener('scroll', handleScroll, { passive: true });

    // Cleanup function
    return () => {
      window.removeEventListener('scroll', handleScroll);
      
      // Clear timeout
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      
      // Cancel animation frame
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [handleScroll, threshold]);

  return { isScrolled, scrollY };
}

/**
 * Custom hook for detecting scroll direction
 * 
 * This hook tracks whether the user is scrolling up or down.
 * Useful for hiding/showing navigation bars based on scroll direction.
 * 
 * @param threshold - Minimum scroll distance to trigger direction change (default: 10)
 * @returns Object containing scroll direction and whether user is scrolling
 * 
 * @example
 * ```tsx
 * const { scrollDirection, isScrolling } = useScrollDirection();
 * 
 * return (
 *   <nav className={scrollDirection === 'down' ? 'translate-y-[-100%]' : 'translate-y-0'}>
 *     Navigation content
 *   </nav>
 * );
 * ```
 */

interface UseScrollDirectionReturn {
  /** Current scroll direction: 'up', 'down', or null if not scrolling */
  scrollDirection: 'up' | 'down' | null;
  /** Whether the user is currently scrolling */
  isScrolling: boolean;
}

export function useScrollDirection(threshold: number = 10): UseScrollDirectionReturn {
  const [scrollDirection, setScrollDirection] = useState<'up' | 'down' | null>(null);
  const [isScrolling, setIsScrolling] = useState(false);
  const lastScrollY = useRef(0);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    lastScrollY.current = window.scrollY;

    const handleScroll = () => {
      // Cancel any pending animation frame
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }

      rafRef.current = requestAnimationFrame(() => {
        const currentScrollY = window.scrollY;
        const difference = currentScrollY - lastScrollY.current;

        // Only update if scroll distance exceeds threshold
        if (Math.abs(difference) > threshold) {
          setScrollDirection(difference > 0 ? 'down' : 'up');
          setIsScrolling(true);
          lastScrollY.current = currentScrollY;
        }

        // Clear existing timeout
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }

        // Reset isScrolling after user stops scrolling
        timeoutRef.current = setTimeout(() => {
          setIsScrolling(false);
        }, 150);
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [threshold]);

  return { scrollDirection, isScrolling };
}

/**
 * Custom hook for detecting when an element enters/exits viewport
 * 
 * This hook uses Intersection Observer API to detect when an element is visible.
 * Useful for lazy loading, animations, and scroll-triggered effects.
 * 
 * @param options - Intersection Observer options
 * @returns Tuple of [ref to attach to element, isIntersecting boolean]
 * 
 * @example
 * ```tsx
 * const [ref, isVisible] = useIntersectionObserver({ threshold: 0.5 });
 * 
 * return (
 *   <div ref={ref} className={isVisible ? 'opacity-100' : 'opacity-0'}>
 *     Content that fades in when visible
 *   </div>
 * );
 * ```
 */

export function useIntersectionObserver(
  options: IntersectionObserverInit = {}
): [React.RefObject<HTMLDivElement>, boolean] {
  const [isIntersecting, setIsIntersecting] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(([entry]) => {
      setIsIntersecting(entry.isIntersecting);
    }, options);

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [options]);

  return [ref, isIntersecting];
}
