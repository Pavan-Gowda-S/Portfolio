import { useEffect, useState, type RefObject } from 'react';

interface UseInViewportOptions {
  rootMargin?: string;
  threshold?: number | number[];
}

/**
 * Viewport- + tab-visibility-gated activity hook.
 * Returns `isActive = isIntersecting && !isDocumentHidden` so offscreen or backgrounded
 * WebGL/2D Canvas loops can drop to 0 rAF ticks immediately.
 */
export function useInViewport<T extends Element>(
  ref: RefObject<T | null>,
  options: UseInViewportOptions = {}
): boolean {
  const { rootMargin = '150px 0px', threshold = 0 } = options;
  const [isIntersecting, setIsIntersecting] = useState(false);
  const [isHidden, setIsHidden] = useState(
    typeof document !== 'undefined' ? document.hidden : false
  );

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setIsIntersecting(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setIsIntersecting(entry.isIntersecting);
        }
      },
      { rootMargin, threshold }
    );
    observer.observe(node);

    return () => observer.disconnect();
  }, [ref, rootMargin, threshold]);

  useEffect(() => {
    const onVis = () => setIsHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  return isIntersecting && !isHidden;
}
