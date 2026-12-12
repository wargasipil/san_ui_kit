/// <reference types="vite/client" />
/// <reference types="mdx" />

interface ImportMetaEnv {
  // VITE_STORYBOOK_URL is where the Storybook link points (default: a local `npm run storybook`).
  readonly VITE_STORYBOOK_URL?: string;
}
