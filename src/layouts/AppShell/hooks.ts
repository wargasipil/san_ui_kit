import { useEffect, useState, useSyncExternalStore } from 'react';
import { keyboardOpen } from './menu';

// Browser hooks and storage helpers of AppShell.

// useMedia follows a CSS media query (false where matchMedia is missing).
export function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      if (typeof matchMedia !== 'function') return () => {};
      const mq = matchMedia(query);
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    },
    () => (typeof matchMedia === 'function' ? matchMedia(query).matches : false),
    () => false,
  );
}

// Chakra's breakpoints: md = 48rem (768 px), lg = 64rem (1024 px).
export const MD_TO_LG = '(min-width: 48em) and (max-width: 63.98em)';

function isEditable(el: Element | null): boolean {
  if (!el) return false;
  const tag = el.tagName;
  if (tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (tag === 'INPUT') {
    const type = (el as HTMLInputElement).type;
    return !['checkbox', 'radio', 'button', 'submit', 'reset', 'range', 'color', 'file'].includes(type);
  }
  return (el as HTMLElement).isContentEditable;
}

// useKeyboardOpen is true while the on-screen keyboard is open (phones).
export function useKeyboardOpen(): boolean {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const vv = globalThis.visualViewport;
    if (!vv) return;
    const check = () => setOpen(keyboardOpen(innerHeight, vv.height, isEditable(document.activeElement)));
    vv.addEventListener('resize', check);
    addEventListener('focusin', check);
    addEventListener('focusout', check);
    return () => {
      vv.removeEventListener('resize', check);
      removeEventListener('focusin', check);
      removeEventListener('focusout', check);
    };
  }, []);
  return open;
}

export const SIDEBAR_KEY = 'san-ui-kit-sidebar';

export function readCollapsed(key: string | null): boolean | undefined {
  if (!key) return undefined;
  try {
    const v = globalThis.localStorage?.getItem(key);
    return v === 'collapsed' ? true : v === 'expanded' ? false : undefined;
  } catch {
    return undefined;
  }
}

export function storeCollapsed(key: string | null, collapsed: boolean) {
  if (!key) return;
  try {
    globalThis.localStorage?.setItem(key, collapsed ? 'collapsed' : 'expanded');
  } catch {
    // storage unavailable: the choice lasts for this page only
  }
}
