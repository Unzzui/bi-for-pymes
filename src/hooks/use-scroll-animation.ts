'use client';

import { useEffect, useRef, useState } from 'react';

interface UseScrollAnimationOptions {
  threshold?: number;
  rootMargin?: string;
  triggerOnce?: boolean;
}

export function useScrollAnimation(options: UseScrollAnimationOptions = {}) {
  const { threshold = 0.1, rootMargin = '0px', triggerOnce = true } = options;
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (triggerOnce) {
            observer.disconnect();
          }
        } else if (!triggerOnce) {
          setIsVisible(false);
        }
      },
      { threshold, rootMargin }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, [threshold, rootMargin, triggerOnce]);

  return { ref, isVisible };
}

// Helper hook for staggered animations
export function useStaggeredAnimation(itemCount: number, options: UseScrollAnimationOptions = {}) {
  const [visibleItems, setVisibleItems] = useState<Set<number>>(new Set());
  const { ref, isVisible } = useScrollAnimation(options);

  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => {
        const newVisible = new Set<number>();
        for (let i = 0; i < itemCount; i++) {
          setTimeout(() => {
            newVisible.add(i);
            setVisibleItems(new Set(newVisible));
          }, i * 100); // 100ms delay between each item
        }
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [isVisible, itemCount]);

  return { ref, visibleItems };
}