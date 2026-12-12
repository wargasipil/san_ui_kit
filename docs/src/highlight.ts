import type { HighlighterCore, ThemedToken } from 'shiki/core';

// Syntax highlighting with Shiki, loaded on first use: the core, the
// JavaScript regex engine (no WebAssembly), four languages and the GitHub
// light and dark themes. Each token carries both colours; CSS picks the dark
// one under the .dark class (see main.tsx), so switching the colour mode does
// not highlight again.

export const langs = ['tsx', 'typescript', 'bash', 'html', 'json'] as const;
export type Lang = (typeof langs)[number];

const aliases: Record<string, Lang> = {
  tsx: 'tsx',
  jsx: 'tsx',
  ts: 'typescript',
  typescript: 'typescript',
  js: 'typescript',
  javascript: 'typescript',
  sh: 'bash',
  shell: 'bash',
  bash: 'bash',
  powershell: 'bash',
  html: 'html',
  json: 'json',
};

export function langOf(name: string | undefined): Lang | undefined {
  return name ? aliases[name.toLowerCase()] : undefined;
}

let loading: Promise<HighlighterCore> | undefined;

export function highlighter(): Promise<HighlighterCore> {
  loading ??= (async () => {
    const [{ createHighlighterCore }, { createJavaScriptRegexEngine }] = await Promise.all([
      import('shiki/core'),
      import('shiki/engine/javascript'),
    ]);
    return createHighlighterCore({
      engine: createJavaScriptRegexEngine(),
      themes: [import('shiki/themes/github-light.mjs'), import('shiki/themes/github-dark.mjs')],
      langs: [
        import('shiki/langs/tsx.mjs'),
        import('shiki/langs/typescript.mjs'),
        import('shiki/langs/bash.mjs'),
        import('shiki/langs/html.mjs'),
        import('shiki/langs/json.mjs'),
      ],
    });
  })();
  return loading;
}

export type Lines = ThemedToken[][];

export async function tokenize(code: string, lang: Lang): Promise<Lines> {
  const h = await highlighter();
  return h.codeToTokens(code, { lang, themes: { light: 'github-light', dark: 'github-dark' } }).tokens;
}
