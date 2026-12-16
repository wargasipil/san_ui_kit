/// <reference types="node" />
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { kitMessages, mergeMessages, SanProvider } from '../../src';
import { docsMessages } from './allMessages';
import { templateFiles, templateNames, templatePages } from './appTemplates';
import { englishTexts } from './englishTexts';
import { exampleIds, pages } from './routes';

// Checks on the Examples menu (the app pages of docs/src/examples, one folder
// per page at <app>/<context>/<page>): each one is listed, shown on its page
// with its source, renders in both languages, imports only what an app has,
// and shows no English in Indonesian.

const dir = (p: string) => fileURLToPath(new URL(p, import.meta.url));

// The kit's phone/desktop switches read window.matchMedia while rendering
// (Chakra's useMediaQuery with ssr: false). Node has no window: give the
// render a desktop one. The real browser renders are the screenshots
// (tests/screenshots/examples-shots.mjs).
const media = (query: string) => ({
  matches: /min-width/.test(query),
  media: query,
  addEventListener() {},
  removeEventListener() {},
});
Object.assign(globalThis, { window: globalThis.window ?? { matchMedia: media } });

const subdirs = (p: string) =>
  readdirSync(dir(p), { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name);

// Every page folder on disk: examples/<app>/<context>/<page>, without the
// shared folders (examples/shared and examples/<app>/shared).
const folders = subdirs('./examples')
  .filter((app) => app !== 'shared')
  .flatMap((app) =>
    subdirs(`./examples/${app}`)
      .filter((context) => context !== 'shared')
      .flatMap((context) => subdirs(`./examples/${app}/${context}`).map((page) => `${app}/${context}/${page}`)),
  );
const examplePages = pages.filter((p) => p.group === 'examples');
const mdxOf = (slug: string) => readFileSync(dir(`./pages/${slug}.mdx`), 'utf8');
const shown = examplePages.map((p) => /<AppExample name="([\w/-]+)"/.exec(mdxOf(p.slug))?.[1]);

// resolve gives the path below docs/src/examples that a relative import of
// the file at `from` (also below docs/src/examples) points at.
function resolve(from: string, spec: string): string {
  const parts = from.split('/').slice(0, -1);
  for (const seg of spec.split('/')) {
    if (seg === '..') parts.pop();
    else if (seg !== '.') parts.push(seg);
  }
  return parts.join('/');
}

describe('app page examples', () => {
  it('there are the twenty-seven pages of the Examples menu, by app and context', () => {
    expect(examplePages.map((p) => p.slug)).toEqual([
      'examples/apotek-sehat/selling/pos',
      'examples/apotek-sehat/selling/orders',
      'examples/apotek-sehat/selling/prescriptions',
      'examples/apotek-sehat/selling/customers',
      'examples/apotek-sehat/inventory/products',
      'examples/apotek-sehat/inventory/product-detail',
      'examples/apotek-sehat/inventory/categories',
      'examples/apotek-sehat/inventory/manufacturers',
      'examples/apotek-sehat/inventory/suppliers',
      'examples/apotek-sehat/inventory/warehouses',
      'examples/apotek-sehat/inventory/stock',
      'examples/apotek-sehat/inventory/import',
      'examples/apotek-sehat/purchasing/purchases',
      'examples/apotek-sehat/purchasing/agreements',
      'examples/apotek-sehat/finance/cash-bank',
      'examples/apotek-sehat/finance/financial-statements',
      'examples/apotek-sehat/reports/dashboard',
      'examples/apotek-sehat/reports/analytics',
      'examples/apotek-sehat/admin/users',
      'examples/apotek-sehat/admin/settings',
      'examples/apotek-sehat/admin/profile',
      'examples/san-tower/home/dashboard',
      'examples/san-tower/runs/list',
      'examples/san-tower/runs/detail',
      'examples/san-tower/settings/form',
      'examples/san-tower/auth/sign-in',
      'examples/san-tower/auth/first-run',
    ]);
  });
  it('every Examples page shows its own folder, and every folder is shown', () => {
    expect(examplePages.map((p, i) => [p.slug, shown[i]])).toEqual(examplePages.map((p) => [p.slug, p.slug.slice(9)]));
    expect([...shown].sort()).toEqual([...folders].sort());
    expect([...templateNames].sort()).toEqual([...folders].sort());
    expect([...exampleIds].sort()).toEqual([...folders].sort());
  });
  it('page folders are named <app>/<context>/<page> in kebab case', () => {
    for (const f of folders) expect(f).toMatch(/^[a-z][a-z-]*\/[a-z][a-z-]*\/[a-z][a-z-]*$/);
  });
  it('the small examples (snippets) are single files, so their names never look like an app page', () => {
    expect(subdirs('./snippets')).toEqual([]);
  });

  describe.each(folders)('%s', (name) => {
    const files = templateFiles(name);
    const own = files.filter((f) => f.path.startsWith(`${name}/`));
    const app = name.split('/')[0];

    it('its source is there: the page first, its texts, then the rest', () => {
      expect(files[0].path).toMatch(new RegExp(`^${name}/\\w+Page\\.tsx$`));
      expect(files[0].source).toContain('export default function');
      expect(files[1].path).toBe(`${name}/messages.ts`);
      expect(files[1].source).toContain('defineMessages(');
      // every file of the folder is listed (nothing the page needs is hidden)
      const onDisk = readdirSync(dir(`./examples/${name}`), { recursive: true, withFileTypes: true })
        .filter((e) => e.isFile())
        .map((e) => `${name}/${[...e.parentPath.replace(/\\/g, '/').split(`/examples/${name}`)[1].split('/').filter(Boolean), e.name].join('/')}`);
      expect(own.map((f) => f.path).sort()).toEqual(onDisk.sort());
      // one page component per folder
      expect(onDisk.filter((p) => /^[^/]+\/[^/]+\/[^/]+\/\w+Page\.tsx$/.test(p))).toHaveLength(1);
    });

    it('it imports only the kit, Chakra, React, Lucide, its own files and the shared ones', () => {
      for (const f of files) {
        for (const [, spec] of f.source.matchAll(/from '([^']+)'/g)) {
          expect(spec, f.path).toMatch(/^(@wargasipil\/san-ui-kit(\/theme)?|@chakra-ui\/react|react|lucide-react|\.{1,2}\/.+)$/);
          if (!spec.startsWith('.')) continue;
          // a page's files reach its own folder, its app's shared folder and
          // examples/shared, never another page's folder or another app
          const target = resolve(f.path, spec);
          const allowed = [`${name}/`, `${app}/shared/`, 'shared/'];
          expect(allowed.some((a) => target.startsWith(a)), `${f.path}: ${spec}`).toBe(true);
        }
      }
    });

    it('it writes no English text in its code (every text comes from its messages)', () => {
      const found = Object.fromEntries(
        files.map((f) => [f.path, englishTexts(f.source)] as const).filter(([, texts]) => texts.length > 0),
      );
      expect(found).toEqual({});
    });

    it('its texts exist in both languages', () => {
      const own = files.find((f) => f.path === `${name}/messages.ts`)!.source;
      expect(own).toMatch(/defineMessages\(\s*\{[\s\S]+\},\s*\{[\s\S]+\},?\s*\)/);
    });

    it.each(['en', 'id'] as const)('it renders in %s with its own texts', (lang) => {
      const Page = templatePages[name];
      const html = renderToString(
        createElement(SanProvider, { messages: docsMessages, lang, toaster: false, confirmHost: false }, createElement(Page)),
      );
      expect(html.length).toBeGreaterThan(500);
      // no message key is left untranslated on the page
      expect(html).not.toMatch(/>\s*(app|shop|runs|run|settings|dash|first|signin|product|prod|fin|mf|cash|sup|cust|cat|user|wh|sell|pos|ord|rx|stk|po|agr|buy)\.[\w.]+\s*</);
    });
  });

  it('a page in Indonesian shows its Indonesian title', () => {
    const html = renderToString(
      createElement(
        SanProvider,
        { messages: docsMessages, lang: 'id', toaster: false, confirmHost: false },
        createElement(templatePages['san-tower/runs/list']),
      ),
    );
    expect(html).toContain('Setiap proses dari alur kerja Anda');
    expect(html).not.toContain('Every run of your workflows');
  });

  it('the docs texts do not change any kit text', () => {
    const merged = mergeMessages(kitMessages, docsMessages);
    for (const [key, text] of Object.entries(kitMessages.en)) expect(merged.en[key], key).toBe(text);
    for (const [key, text] of Object.entries(kitMessages.id)) expect(merged.id[key], key).toBe(text);
  });
});
