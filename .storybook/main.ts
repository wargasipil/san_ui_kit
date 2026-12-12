import type { StorybookConfig } from '@storybook/react-vite';
import { fileURLToPath } from 'node:url';
import { mergeConfig } from 'vite';

// Stories import the kit by its package name, as an app would; both entries
// point at the source.
const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const alias = [
  { find: /^@wargasipil\/san-ui-kit\/theme$/, replacement: here('../src/theme/index.ts') },
  { find: /^@wargasipil\/san-ui-kit$/, replacement: here('../src/index.ts') },
];

const config: StorybookConfig = {
  // Stories live next to their component: src/<layer>/<Name>/<Name>.stories.tsx.
  stories: ['../src/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-a11y', '@storybook/addon-vitest'],
  framework: {
    name: '@storybook/react-vite',
    options: {},
  },
  core: {
    disableTelemetry: true,
    disableWhatsNewNotifications: true,
  },
  typescript: {
    reactDocgen: false,
  },
  viteFinal: (config) => mergeConfig(config, { resolve: { alias } }),
};

export default config;
