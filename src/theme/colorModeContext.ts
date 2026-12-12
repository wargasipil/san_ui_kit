import { createContext, useContext } from 'react';
import type { ColorModeSetting } from './colorMode';
import type { Mode } from './colors';

// The React side of the colour mode: SanProvider fills the context, and
// ThemeSwitch and apps read it with useColorMode.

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
