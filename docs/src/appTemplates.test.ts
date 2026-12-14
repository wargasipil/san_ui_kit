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
import { pages } from './routes';

// Checks on the Examples menu (the app pages of docs/src/templates): each one
// is listed, shown on its page with its source, renders in both languages,
// imports only what an app has, and shows no English in Indonesian.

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
const folders = readdirSync(dir('./templates')).filter((f) => f !== 'shared');
const examplePages = pages.filter((p) => p.group === 'examples');
const mdxOf = (slug: string) => readFileSync(dir(`./pages/${slug}.mdx`), 'utf8');
const shown = examplePages.map((p) => /<AppExample name="([\w-]+)"/.exec(mdxOf(p.slug))?.[1]);

describe('app page examples', () => {
  it('there are the twenty-seven pages of the Examples menu', () => {
    expect(examplePages.map((p) => p.slug)).toEqual([
      'example-list',
      'example-detail',
      'example-products',
      'example-product-detail',
      'example-manufacturers',
      'example-suppliers',
      'example-customers',
      'example-categories',
      'example-pos',
      'example-orders',
      'example-prescriptions',
      'example-warehouses',
      'example-stock',
      'example-purchases',
      'example-agreements',
      'example-users',
      'example-cash-bank',
      'example-financial-statements',
      'example-shop-dashboard',
      'example-analytics',
      'example-shop-settings',
      'example-profile',
      'example-import',
      'example-settings',
      'example-dashboard',
      'example-first-run',
      'example-sign-in',
    ]);
  });
  it('every Examples page shows one template folder, and every folder is shown', () => {
    expect(shown.every((n) => n !== undefined)).toBe(true);
    expect([...shown].sort()).toEqual([...folders].sort());
    expect([...templateNames].sort()).toEqual([...folders].sort());
  });
  it('no template folder shares its name with a small example (the frames look both up)', () => {
    const small = readdirSync(dir('./examples')).map((f) => f.replace(/\.tsx$/, ''));
    expect(folders.filter((f) => small.includes(f))).toEqual([]);
  });

  describe.each(folders)('%s', (name) => {
    const files = templateFiles(name);
    const own = files.filter((f) => f.path.startsWith(`${name}/`));

    it('its source is there: the page first, its texts, then the rest', () => {
      expect(files[0].path).toMatch(new RegExp(`^${name}/\\w+Page\\.tsx$`));
      expect(files[0].source).toContain('export default function');
      expect(files[1].path).toBe(`${name}/messages.ts`);
      expect(files[1].source).toContain('defineMessages(');
      // every file of the folder is listed (nothing the page needs is hidden)
      const onDisk = readdirSync(dir(`./templates/${name}`), { recursive: true, withFileTypes: true })
        .filter((e) => e.isFile())
        .map((e) => `${name}/${[...e.parentPath.replace(/\\/g, '/').split(`/templates/${name}`)[1].split('/').filter(Boolean), e.name].join('/')}`);
      expect(own.map((f) => f.path).sort()).toEqual(onDisk.sort());
    });

    it('it imports only the kit, Chakra, React, Lucide and its own files', () => {
      for (const f of files) {
        for (const [, spec] of f.source.matchAll(/from '([^']+)'/g)) {
          expect(spec, f.path).toMatch(/^(@wargasipil\/san-ui-kit(\/theme)?|@chakra-ui\/react|react|lucide-react|\.{1,2}\/.+)$/);
          if (spec.startsWith('../')) expect(spec, f.path).toMatch(/^(\.\.\/shared\/|\.\.\/[\w]+$)/);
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
      createElement(SanProvider, { messages: docsMessages, lang: 'id', toaster: false, confirmHost: false }, createElement(templatePages['runs-list'])),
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
