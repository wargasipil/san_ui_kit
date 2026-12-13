import { useCallback, useEffect, useMemo, useState } from 'react';
import { compactShown } from './scroll';
import { type DetailTabTree, flatTabs, resolveTab, tabSections } from './tabs';

export interface DetailValueOptions {
  tabs: DetailTabTree;
  value?: string;
  defaultValue?: string;
  onValueChange?(details: { value: string }): void;
}

// useDetailValue keeps the tab on show: controlled (value + onValueChange,
// for a tab in the URL) or by itself (defaultValue). A value the list does
// not hold (a tab hidden for the role) shows the first tab.
export function useDetailValue({ tabs, value, defaultValue, onValueChange }: DetailValueOptions) {
  const sections = useMemo(() => tabSections(tabs), [tabs]);
  const flat = useMemo(() => flatTabs(tabs), [tabs]);
  const [own, setOwn] = useState(defaultValue);
  const asked = value !== undefined ? value : own;
  const shown = resolveTab(flat, asked);
  const select = useCallback(
    (next: string) => {
      if (value === undefined) setOwn(next);
      onValueChange?.({ value: next });
    },
    [value, onValueChange],
  );
  return { sections, tabs: flat, value: shown, select };
}

// useCompact watches the page's scroll and says when the full header has
// gone under the sticky line where the one-line header shows. It listens on
// the window and on any scrolling element (capture), so it works inside a
// scrolling container as well.
export function useCompact(header: HTMLElement | null, sticky: HTMLElement | null): boolean {
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    if (!header || !sticky || typeof window === 'undefined') return;
    let frame = 0;
    const check = () => {
      frame = 0;
      const top = parseFloat(getComputedStyle(sticky).top) || 0;
      setCompact(compactShown(header.getBoundingClientRect().bottom, top));
    };
    const onScroll = () => {
      if (frame === 0) frame = requestAnimationFrame(check);
    };
    check();
    window.addEventListener('scroll', onScroll, { capture: true, passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll, { capture: true });
      window.removeEventListener('resize', onScroll);
      if (frame !== 0) cancelAnimationFrame(frame);
    };
  }, [header, sticky]);
  return compact;
}
