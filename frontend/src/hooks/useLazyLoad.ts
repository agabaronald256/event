import { useEffect, useRef, useState } from 'react';

/**
 * useLazyLoad Hook
 * 
 * Uses Intersection Observer to detect when an element enters the viewport.
 * Useful for lazy loading images, components, or triggering animations.
 * 
 * @param options - IntersectionObserver options
 * @returns Object with ref to attach to element and isVisible state
 * 
 * @example
 * const { ref, isVisible } = useLazyLoad({ rootMargin: '50px' });
 * 
 * <div ref={ref}>
 *   {isVisible && <ExpensiveComponent />}
 * </div>
 */
export function useLazyLoad(options?: IntersectionObserverInit) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          // Disconnect after first intersection to save resources
          observer.disconnect();
        }
      },
      {
        rootMargin: '50px', // Start loading 50px before element enters viewport
        ...options,
      }
    );

    const currentRef = ref.current;
    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, [options]);

  return { ref, isVisible };
}
