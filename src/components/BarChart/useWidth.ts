import { type RefObject, useLayoutEffect, useState } from 'react';

// useWidth follows the px width of an element (ResizeObserver), so the chart
// draws its SVG at the real size: text stays sharp and the labels that fit
// are counted. Before the first measure (and without a DOM) it gives
// `fallback`.
export function useWidth(ref: RefObject<HTMLElement | null>, fallback = 480): number {
  const [width, setWidth] = useState(fallback);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const w = Math.floor(el.getBoundingClientRect().width);
      if (w > 0) setWidth(w);
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return width;
}
