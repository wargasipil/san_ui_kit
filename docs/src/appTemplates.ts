import type { ComponentType } from 'react';

// The app page examples (the Examples menu): one folder per page at
// docs/src/examples/<app>/<context>/<page>, built only from the kit's public
// API and Chakra, like an app would be. Each folder holds its page (the one
// file ending in Page.tsx, its default export), its texts (messages.ts) and
// its own parts. The pages of one app share examples/<app>/shared (its app
// frame and menu); code used by several apps goes in examples/shared.
//
// An example is named by its folder: "<app>/<context>/<page>".

const pageModules = import.meta.glob<{ default: ComponentType }>('./examples/*/*/*/*Page.tsx', { eager: true });
const sources = import.meta.glob<string>('./examples/**/*.{ts,tsx}', { eager: true, query: '?raw', import: 'default' });

// relative turns "./examples/apotek-sehat/selling/pos/PosPage.tsx" into
// "apotek-sehat/selling/pos/PosPage.tsx" (the path below docs/src/examples).
const relative = (path: string) => path.replace(/^\.\/examples\//, '');
const folderOf = (path: string) => relative(path).split('/').slice(0, 3).join('/');
const isShared = (path: string) => relative(path).split('/').includes('shared');

// templatePages maps an example's name ("san-tower/runs/list") to its page component.
export const templatePages: Record<string, ComponentType> = Object.fromEntries(
  Object.entries(pageModules)
    .filter(([path]) => !isShared(path))
    .map(([path, mod]) => [folderOf(path), mod.default]),
);

export const templateNames = Object.keys(templatePages);

export interface TemplateFile {
  // path is relative to docs/src/examples: "san-tower/runs/list/RunsPage.tsx".
  path: string;
  source: string;
}

// importsOf lists the example files a source imports by a relative path.
function importsOf(fromPath: string, source: string): string[] {
  const dir = fromPath.split('/').slice(0, -1);
  const out: string[] = [];
  for (const [, spec] of source.matchAll(/from '(\.{1,2}\/[^']+)'/g)) {
    const parts = [...dir];
    for (const seg of spec.split('/')) {
      if (seg === '..') parts.pop();
      else if (seg !== '.') parts.push(seg);
    }
    const base = parts.join('/');
    const hit = [`${base}.tsx`, `${base}.ts`].find((p) => p in sources);
    if (hit) out.push(hit);
  }
  return out;
}

// templateFiles gives every file a page needs, in reading order: the page,
// its texts, its other files and parts, then the shared files it uses.
export function templateFiles(name: string): TemplateFile[] {
  const entry = Object.keys(pageModules).find((p) => !isShared(p) && folderOf(p) === name);
  if (!entry) return [];
  const seen = new Set<string>([entry]);
  const queue = [entry];
  while (queue.length > 0) {
    const path = queue.shift()!;
    for (const dep of importsOf(path, sources[path] ?? '')) {
      if (!seen.has(dep)) {
        seen.add(dep);
        queue.push(dep);
      }
    }
  }
  const own = (p: string) => relative(p).startsWith(`${name}/`);
  const rank = (p: string) =>
    p === entry ? 0 : !own(p) ? 4 : p.endsWith('/messages.ts') ? 1 : p.includes('/parts/') ? 3 : 2;
  return [...seen]
    .sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))
    .map((p) => ({ path: relative(p), source: sources[p] }));
}
