import type { ComponentType } from 'react';

// The app page examples (the Examples menu): one folder per page under
// docs/src/templates, built only from the kit's public API and Chakra, like
// an app would be. Each folder holds its page (the one file ending in
// Page.tsx, its default export), its texts (messages.ts) and its own parts.
// The pages inside the app shell share templates/shared (the AppFrame).

const pageModules = import.meta.glob<{ default: ComponentType }>('./templates/*/*Page.tsx', { eager: true });
const sources = import.meta.glob<string>('./templates/**/*.{ts,tsx}', { eager: true, query: '?raw', import: 'default' });

const folderOf = (path: string) => path.split('/')[2];

// templatePages maps a folder name ("runs-list") to its page component.
export const templatePages: Record<string, ComponentType> = Object.fromEntries(
  Object.entries(pageModules).map(([path, mod]) => [folderOf(path), mod.default]),
);

export const templateNames = Object.keys(templatePages).filter((n) => n !== 'shared');

export interface TemplateFile {
  // path is relative to docs/src/templates: "runs-list/RunsPage.tsx".
  path: string;
  source: string;
}

const relative = (path: string) => path.replace(/^\.\/templates\//, '');

// importsOf lists the template files a source imports by a relative path.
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
  const entry = Object.keys(pageModules).find((p) => folderOf(p) === name);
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
  const rank = (p: string) =>
    p === entry ? 0 : folderOf(p) !== name ? 4 : p.endsWith('/messages.ts') ? 1 : p.includes('/parts/') ? 3 : 2;
  return [...seen]
    .sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))
    .map((p) => ({ path: relative(p), source: sources[p] }));
}
