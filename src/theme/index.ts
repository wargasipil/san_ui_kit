// The `@wargasipil/san-ui-kit/theme` entry: the kit's colours and colour
// mode helpers as plain data and functions, with no React or Chakra import.
// Canvas chart libraries, server code, build scripts and tests can use it
// without loading a UI framework. theme.test.ts keeps it that way.

export {
  brand,
  brandSemantic,
  brandSolidDark,
  chart,
  chartColors,
  fonts,
  gray,
  statusPalette,
  surfaces,
  type ChartSlot,
  type Mode,
  type Pair,
  type Status,
} from './colors';
export { contrastRatio, luminance, parseHex } from './contrast';
export {
  applyColorMode,
  COLOR_MODE_KEY,
  colorModeScript,
  initColorMode,
  isColorModeSetting,
  resolveColorMode,
  type ColorModeSetting,
} from './colorMode';
