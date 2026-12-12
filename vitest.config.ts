import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// Three projects:
//   unit            pure logic in Node (npm test)
//   storybook-light every story as a browser test with its a11y check, light mode
//   storybook-dark  the same in dark mode (npm run test:storybook runs both)
// Run vitest from the package folder: configDir is relative to it.
const configDir = '.storybook';

// Stories, fixtures and the docs' tests import the kit by its package name, as
// an app would: point both entries at the source, so nothing needs a library
// build first (as in CI).
const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const alias = [
  { find: /^@wargasipil\/san-ui-kit\/theme$/, replacement: here('./src/theme/index.ts') },
  { find: /^@wargasipil\/san-ui-kit$/, replacement: here('./src/index.ts') },
];

// The storybook plugin names both projects "storybook", so the browser
// instance carries the unique name used with --project.
const browser = (name: string) => ({
  enabled: true,
  headless: true,
  provider: playwright({}),
  instances: [{ browser: 'chromium' as const, name }],
});

export default defineConfig({
  resolve: { alias },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          environment: 'node',
          include: ['src/**/*.test.ts', 'docs/src/**/*.test.ts', 'scripts/**/*.test.ts'],
        },
      },
      {
        extends: true,
        plugins: [storybookTest({ configDir })],
        define: { __SB_THEME__: JSON.stringify('light') },
        test: { name: 'storybook-light', browser: browser('storybook-light') },
      },
      {
        extends: true,
        plugins: [storybookTest({ configDir })],
        define: { __SB_THEME__: JSON.stringify('dark') },
        test: { name: 'storybook-dark', browser: browser('storybook-dark') },
      },
    ],
  },
});
