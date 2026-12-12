import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react';
import { brand, brandSemantic, chart, fonts, gray, type Pair, surfaces } from './colors';

// The kit's Chakra system: Chakra's default config plus the brand palette,
// zinc neutrals, page tokens, chart colours and the system font.

const pair = ([light, dark]: Pair) => ({ value: { base: light, _dark: dark } });
const scale = (values: Record<number, string>) =>
  Object.fromEntries(Object.entries(values).map(([k, v]) => [k, { value: v }]));
const pairs = (values: Record<string | number, Pair>) =>
  Object.fromEntries(Object.entries(values).map(([k, v]) => [k, pair(v)]));

export const config = defineConfig({
  globalCss: {
    'html, body': {
      bg: 'page',
      color: 'ink',
      fontFamily: 'body',
    },
    'code, kbd, pre, samp': {
      fontFamily: 'mono',
    },
  },
  theme: {
    tokens: {
      colors: {
        brand: scale(brand),
        gray: scale(gray),
      },
      fonts: {
        body: { value: fonts.body },
        heading: { value: fonts.body },
        mono: { value: fonts.mono },
      },
    },
    semanticTokens: {
      colors: {
        brand: pairs(brandSemantic),
        chart: pairs(chart),
        page: pair(surfaces.page),
        surface: pair(surfaces.surface),
        ink: { DEFAULT: pair(surfaces.ink), muted: pair(surfaces.muted) },
        border: { DEFAULT: pair(surfaces.border) },
      },
    },
  },
});

// system is passed to ChakraProvider (SanProvider does it for you).
export const system = createSystem(defaultConfig, config);
