import { createContext, useContext } from 'react';
import type { Mode } from './colors';

// Colour mode: light, dark, or follow the system. The choice is kept in
// localStorage; the resolved mode is a `light`/`dark` class plus
// color-scheme on <html>, which is what Chakra's _dark condition reads.

export type ColorModeSetting = Mode | 'system';

export const COLOR_MODE_KEY = 'san-ui-kit-color-mode';

export function isColorModeSetting(v: unknown): v is ColorModeSetting {
  return v === 'light' || v === 'dark' || v === 'system';
}

export function readStoredColorMode(key = COLOR_MODE_KEY): ColorModeSetting | null {
  try {
    const v = globalThis.localStorage?.getItem(key);
    return isColorModeSetting(v) ? v : null;
  } catch {
    return null;
  }
}

export function storeColorMode(setting: ColorModeSetting, key = COLOR_MODE_KEY) {
  try {
    globalThis.localStorage?.setItem(key, setting);
  } catch {
    // storage unavailable (private mode, sandboxed iframe): the choice lasts for this page only
  }
}

export function systemPrefersDark(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches;
}

export function resolveColorMode(setting: ColorModeSetting, systemDark: boolean): Mode {
  return setting === 'system' ? (systemDark ? 'dark' : 'light') : setting;
}

export function applyColorMode(mode: Mode, root: HTMLElement | undefined = globalThis.document?.documentElement) {
  if (!root) return;
  root.classList.toggle('dark', mode === 'dark');
  root.classList.toggle('light', mode === 'light');
  root.style.colorScheme = mode;
  root.dataset.theme = mode;
}

// colorModeScript is a small inline script for the <head> of index.html. It
// applies the stored mode before the first paint, so a dark page never
// flashes white while the bundle loads.
export function colorModeScript(key = COLOR_MODE_KEY, fallback: ColorModeSetting = 'system'): string {
  return (
    '(function(){try{var s=localStorage.getItem(' + JSON.stringify(key) + ')||' + JSON.stringify(fallback) + ';' +
    "var d=s==='dark'||(s!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches);" +
    "var r=document.documentElement;r.classList.add(d?'dark':'light');r.classList.remove(d?'light':'dark');" +
    "r.style.colorScheme=d?'dark':'light';r.dataset.theme=d?'dark':'light';}catch(e){}})();"
  );
}

// initColorMode does the same from JavaScript: call it before the first render
// when you cannot add the inline script.
export function initColorMode(key = COLOR_MODE_KEY, fallback: ColorModeSetting = 'system'): Mode {
  const mode = resolveColorMode(readStoredColorMode(key) ?? fallback, systemPrefersDark());
  applyColorMode(mode);
  return mode;
}

export interface ColorModeState {
  // setting is what the user picked; mode is what is shown.
  setting: ColorModeSetting;
  mode: Mode;
  setColorMode(setting: ColorModeSetting): void;
  toggleColorMode(): void;
}

export const ColorModeContext = createContext<ColorModeState>({
  setting: 'light',
  mode: 'light',
  setColorMode: () => {},
  toggleColorMode: () => {},
});

export function useColorMode(): ColorModeState {
  return useContext(ColorModeContext);
}

// useColorModeValue picks the light or the dark value for the current mode.
export function useColorModeValue<T>(light: T, dark: T): T {
  return useColorMode().mode === 'dark' ? dark : light;
}
