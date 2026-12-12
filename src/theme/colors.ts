// Raw colour values of the kit. They are plain data (no Chakra import), so
// unit tests, canvas chart libraries and non-React code can read them.

export type Mode = 'light' | 'dark';

// A [light, dark] pair.
export type Pair = readonly [light: string, dark: string];

// brand is indigo (Tailwind indigo values).
export const brand = {
  50: '#eef2ff',
  100: '#e0e7ff',
  200: '#c7d2fe',
  300: '#a5b4fc',
  400: '#818cf8',
  500: '#6366f1',
  600: '#4f46e5',
  700: '#4338ca',
  800: '#3730a3',
  900: '#312e81',
  950: '#1e1b4b',
} as const;

// gray replaces Chakra's gray with cool zinc (Tailwind zinc values), so
// every Chakra neutral (bg, fg, border, gray buttons) follows.
export const gray = {
  50: '#fafafa',
  100: '#f4f4f5',
  200: '#e4e4e7',
  300: '#d4d4d8',
  400: '#a1a1aa',
  500: '#71717a',
  600: '#52525b',
  700: '#3f3f46',
  800: '#27272a',
  900: '#18181b',
  950: '#09090b',
} as const;

// brandSolidDark is the filled brand colour in dark mode. Indigo 500
// (#6366f1) gives white text only 4.47:1, below WCAG AA (4.5:1), so the
// solid is nudged a little towards indigo 600 to reach about 4.8:1.
export const brandSolidDark = '#5f60ef';

// The brand palette's semantic values (Chakra's colorPalette slots).
export const brandSemantic = {
  solid: ['#4f46e5', brandSolidDark],
  contrast: ['#ffffff', '#ffffff'],
  fg: ['#4f46e5', '#818cf8'],
  muted: [brand[200], brand[900]],
  subtle: [brand[100], brand[950]],
  emphasized: [brand[300], brand[800]],
  focusRing: [brand[600], brand[400]],
} as const satisfies Record<string, Pair>;

// Surfaces and text of an app page.
export const surfaces = {
  page: [gray[50], gray[950]],
  surface: ['#ffffff', gray[900]],
  ink: [gray[900], gray[50]],
  muted: [gray[600], gray[400]],
  border: [gray[200], gray[800]],
  // error is the text of a validation answer next to a field (Chakra's
  // fg.error): red 700 / red 400, AA on the page and the surface (red 500 is not).
  error: ['#b91c1c', '#f87171'],
} as const satisfies Record<string, Pair>;

// Chart series colours. chart.1 is the brand indigo and chart.7 a teal; the
// others are the all-pairs-checked series of the knowledge graph theme.
export const chart = {
  1: ['#4f46e5', '#818cf8'],
  2: ['#eb6834', '#d95926'],
  3: ['#1baf7a', '#199e70'],
  4: ['#eda100', '#c98500'],
  5: ['#e87ba4', '#d55181'],
  6: ['#008300', '#008300'],
  7: ['#0f8a83', '#2bb3a9'],
  8: ['#e34948', '#e66767'],
} as const satisfies Record<number, Pair>;

export type ChartSlot = keyof typeof chart;

// chartColors gives the eight chart colours of a mode as plain strings, in
// order, for canvas libraries that cannot read CSS variables.
export function chartColors(mode: Mode): string[] {
  const i = mode === 'dark' ? 1 : 0;
  return (Object.keys(chart) as unknown as ChartSlot[]).sort((a, b) => a - b).map((k) => chart[k][i]);
}

// Statuses map to Chakra's own palettes.
export const statusPalette = {
  passed: 'green',
  failed: 'red',
  running: 'blue',
  warning: 'orange',
  pending: 'gray',
  skipped: 'gray',
  info: 'blue',
} as const;

export type Status = keyof typeof statusPalette;

export const fonts = {
  body: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  mono: 'ui-monospace, "Cascadia Mono", Consolas, monospace',
} as const;
