import { useEffect, useRef, useState } from 'react';

/**
 * Custom IntersectionObserver hook for lightweight scroll-reveal triggers
 * and animated statistics counters. Respects prefers-reduced-motion.
 *
 * @param {{ threshold?: number, rootMargin?: string, triggerOnce?: boolean }} [options]
 * @returns {[import('react').RefObject<HTMLElement | null>, boolean]}
 */
export function useScrollReveal({
  threshold = 0.16,
  rootMargin = '0px 0px -48px 0px',
  triggerOnce = true,
} = {}) {
  const elementRef = useRef(null);
  const [isVisible, setIsVisible] = useState(() => {
    if (typeof window === 'undefined') return true;
    if (typeof IntersectionObserver === 'undefined') return true;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    const node = elementRef.current;
    if (!node || isVisible || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            if (triggerOnce) {
              observer.unobserve(entry.target);
            }
          } else if (!triggerOnce) {
            setIsVisible(false);
          }
        });
      },
      { threshold, rootMargin }
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, [threshold, rootMargin, triggerOnce, isVisible]);

  return [elementRef, isVisible];
}
