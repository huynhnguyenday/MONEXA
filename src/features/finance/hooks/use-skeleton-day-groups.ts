'use client';
import { useEffect, useRef, useState } from 'react';

// Fill desktop history viewports with rows at their normal size, including on resize.
export function useSkeletonDayGroups() {
  const ref = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(2);
  useEffect(() => {
    const viewport = ref.current;
    const day = viewport?.querySelector<HTMLElement>('[data-skeleton-day]');
    if (!viewport || !day) return;
    const desktop = window.matchMedia('(min-width: 1024px)');
    const update = () => {
      if (!desktop.matches) {
        setCount(2);
        return;
      }
      const style = getComputedStyle(day);
      const height = day.getBoundingClientRect().height + parseFloat(style.marginBottom || '0');
      if (height > 0) setCount(Math.max(2, Math.ceil(viewport.clientHeight / height)));
    };
    const observer = new ResizeObserver(update);
    observer.observe(viewport);
    observer.observe(day);
    update();
    return () => observer.disconnect();
  }, []);
  return { ref, count };
}
