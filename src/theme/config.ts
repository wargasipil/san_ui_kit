import { defineConfig } from '@chakra-ui/react';
import { brand, brandSemantic, chart, fonts, gray, type Pair, surfaces } from './colors';

// The kit's tokens as a Chakra config: the brand palette, zinc neutrals,
// page tokens, chart colours and the system font. The full system
// (src/system.ts) adds every component's recipe on top of it; it sits above
// all layers because it collects recipes from components, patterns and
// layouts.

const pair = ([light, dark]: Pair) => ({ value: { base: light, _dark: dark } });
const scale = (values: Record<number, string>) =>
  Object.fromEntries(Object.entries(values).map(([k, v]) => [k, { value: v }]));
const pairs = (values: Record<string | number, Pair>) =>
  Object.fromEntries(Object.entries(values).map(([k, v]) => [k, pair(v)]));

export const tokensConfig = defineConfig({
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
        // Chakra's own fg.error has a _light value too, which would win over a base.
        fg: { error: { value: { base: surfaces.error[0], _light: surfaces.error[0], _dark: surfaces.error[1] } } },
      },
    },
  },
});
