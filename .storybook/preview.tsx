import type { Decorator, Preview } from '@storybook/react-vite';
import { type ReactNode, useEffect, useState } from 'react';
import { type ColorModeSetting, type Lang, SanProvider } from '../src';

// Every story renders inside SanProvider. The toolbar's Theme and Language
// globals drive it; the vitest project "storybook-dark" starts in dark mode
// (it defines __SB_THEME__), so every story's a11y check runs in both modes.

declare const __SB_THEME__: string | undefined;
const startTheme: ColorModeSetting = typeof __SB_THEME__ === 'string' && __SB_THEME__ === 'dark' ? 'dark' : 'light';

// Frame follows the toolbar, and also lets the story's own switches change
// the mode and language (until the toolbar changes again).
function Frame({ theme, lang, children }: { theme: ColorModeSetting; lang: Lang; children: ReactNode }) {
  const [mode, setMode] = useState(theme);
  const [language, setLanguage] = useState(lang);
  useEffect(() => setMode(theme), [theme]);
  useEffect(() => setLanguage(lang), [lang]);
  return (
    <SanProvider colorMode={mode} onColorModeChange={setMode} lang={language} onLangChange={setLanguage}>
      {children}
    </SanProvider>
  );
}

const withSan: Decorator = (Story, context) => (
  <Frame theme={(context.globals.theme ?? startTheme) as ColorModeSetting} lang={(context.globals.lang ?? 'en') as Lang}>
    <Story />
  </Frame>
);

const preview: Preview = {
  decorators: [withSan],
  globalTypes: {
    theme: {
      description: 'Colour mode',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Light', icon: 'sun' },
          { value: 'dark', title: 'Dark', icon: 'moon' },
        ],
        dynamicTitle: true,
      },
    },
    lang: {
      description: 'Language',
      toolbar: {
        title: 'Language',
        icon: 'globe',
        items: [
          { value: 'en', title: 'English' },
          { value: 'id', title: 'Bahasa Indonesia' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: startTheme,
    lang: 'en',
  },
  parameters: {
    layout: 'padded',
    controls: { expanded: true },
    // 'error' makes every accessibility violation fail the story's test.
    a11y: { test: 'error' },
  },
};

export default preview;
