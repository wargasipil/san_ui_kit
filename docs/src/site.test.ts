/// <reference types="node" />
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { colorModeScript } from '../../src/theme/colorMode';
import { englishTexts } from './englishTexts';
import { siteMessages } from './messages';
import {
  anchorFromHash,
  exampleIds,
  exampleOfOldName,
  frameFromHash,
  frameHref,
  pages,
  redirectOf,
  slugFromHash,
} from './routes';

// Checks on the docs site that need no browser: every page has its MDX file
// and nav text, every example is shown on a page, and index.html carries the
// kit's own colour mode script.

const dir = (p: string) => fileURLToPath(new URL(p, import.meta.url));
// MDX files sit in sub-folders too (pages/examples/<app>/<context>/<page>.mdx).
const mdxFiles = readdirSync(dir('./pages'), { recursive: true, encoding: 'utf8' })
  .map((f) => f.replace(/\\/g, '/'))
  .filter((f) => f.endsWith('.mdx'));
const exampleFiles = readdirSync(dir('./snippets')).filter((f) => f.endsWith('.tsx'));
const allMdx = mdxFiles.map((f) => readFileSync(dir(`./pages/${f}`), 'utf8')).join('\n');

describe('docs pages', () => {
  it('every page in the list has its MDX file, and every MDX file is listed', () => {
    expect(pages.map((p) => `${p.slug}.mdx`).sort()).toEqual([...mdxFiles].sort());
  });
  it('every page title has a text in both languages', () => {
    for (const p of pages) {
      expect(siteMessages.en[p.title], p.slug).toBeTruthy();
      expect(siteMessages.id[p.title], p.slug).toBeTruthy();
    }
  });
  it('every internal link points at a page', () => {
    const slugs = new Set(pages.map((p) => p.slug));
    const links = [...allMdx.matchAll(/\]\(#\/([\w/-]*)(#[\w-]+)?\)/g)].map((m) => m[1]);
    expect(links.length).toBeGreaterThan(0);
    for (const slug of links) expect(slugs.has(slugFromHash(`#/${slug}`)), slug).toBe(true);
  });
});

describe('docs examples', () => {
  it('every example file is shown on a page, and every shown example exists', () => {
    const used = new Set([...allMdx.matchAll(/<Example name="([\w-]+)"/g)].map((m) => m[1]));
    const files = new Set(exampleFiles.map((f) => f.replace(/\.tsx$/, '')));
    expect([...files].filter((f) => !used.has(f))).toEqual([]);
    expect([...used].filter((u) => !files.has(u))).toEqual([]);
  });
  it('examples import the kit by its package name, as an app would', () => {
    for (const f of exampleFiles) {
      const src = readFileSync(dir(`./snippets/${f}`), 'utf8');
      expect(src, f).not.toMatch(/from '\.\.\/\.\.\/(\.\.\/)?src/);
    }
  });
  it('examples take the texts they show from messages, so Indonesian shows no English', () => {
    const found: Record<string, string[]> = {};
    for (const f of exampleFiles) {
      if (f === 'i18n-define-messages.tsx') continue; // it shows defining messages inline
      const texts = englishTexts(readFileSync(dir(`./snippets/${f}`), 'utf8'));
      if (texts.length > 0) found[f] = texts;
    }
    expect(found).toEqual({});
  });
  it('the English-text check finds JSX text, text props and notify titles', () => {
    const src = [
      `<Button>Reload sample</Button>`,
      `{ key: 'name', header: 'Name' }`,
      `<Field.Label>Post date</Field.Label>`,
      `notify('Deleted rows', 'success')`,
      `<Stat label="Runs today" value="1,284" />`,
      `<Text>{t('demo.table.name')}</Text> <SanIcon size="sm" /> sm`,
    ].join('\n');
    expect(englishTexts(src)).toEqual(['Reload sample', 'Post date', 'Name', 'Runs today', "notify('Deleted rows'"]);
  });
});

describe('docs index.html', () => {
  it('has the same colour mode script as colorModeScript()', () => {
    const html = readFileSync(dir('../index.html'), 'utf8');
    expect(html).toContain(colorModeScript());
  });
});

describe('the Guidelines page', () => {
  it('comes right after the introduction and renders docs/guidelines.md itself', () => {
    expect(pages[1].slug).toBe('guidelines');
    const page = readFileSync(dir('./pages/guidelines.mdx'), 'utf8');
    const component = readFileSync(dir('./guidelines.tsx'), 'utf8');
    expect(page).toContain('<GuidelinesPage');
    expect(component).toContain("from '../guidelines.md'");
  });
  it('is linked from the README and CONTRIBUTING.md', () => {
    for (const f of ['../../README.md', '../../CONTRIBUTING.md']) {
      expect(readFileSync(dir(f), 'utf8'), f).toContain('(docs/guidelines.md)');
    }
  });
});

describe('anchorFromHash', () => {
  it.each([
    ['#/guidelines#5-layout', '5-layout'],
    ['#/guidelines', null],
    ['#/', null],
    ['', null],
  ])('%j -> %j', (hash, anchor) => {
    expect(anchorFromHash(hash)).toBe(anchor);
  });
  it('a section link still opens its page', () => {
    expect(slugFromHash('#/guidelines#5-layout')).toBe('guidelines');
  });
});

describe('slugFromHash', () => {
  it.each([
    ['', 'introduction'],
    ['#/', 'introduction'],
    ['#/data-table', 'data-table'],
    ['#/data-table/', 'data-table'],
    ['#/stat?x=1', 'stat'],
  ])('%j -> %s', (hash, slug) => {
    expect(slugFromHash(hash)).toBe(slug);
  });
});

describe('frameFromHash', () => {
  it('reads an example frame with its mode and language', () => {
    expect(frameFromHash('#/frame/app-shell-basic?mode=dark&lang=id')).toEqual({
      name: 'app-shell-basic',
      mode: 'dark',
      lang: 'id',
    });
    expect(frameFromHash(frameHref('data-table-cards', 'light', 'en'))).toEqual({
      name: 'data-table-cards',
      mode: 'light',
      lang: 'en',
    });
  });
  it('falls back to light and English, and ignores other hashes', () => {
    expect(frameFromHash('#/frame/x')).toEqual({ name: 'x', mode: 'light', lang: 'en' });
    expect(frameFromHash('#/data-table')).toBeNull();
    expect(frameFromHash('')).toBeNull();
  });
  it('frames only examples that exist', () => {
    const framed = [...allMdx.matchAll(/<Example name="([\w-]+)" frame=/g)].map((m) => m[1]);
    expect(framed.length).toBeGreaterThan(0);
    for (const name of framed) expect(exampleFiles, name).toContain(`${name}.tsx`);
  });
});

describe('the examples\' addresses', () => {
  const slugs = new Set(pages.map((p) => p.slug));
  // Every page the Examples menu had before the pages were grouped by app and
  // context, as it was linked (#/example-<name>).
  const oldSlugs: Record<string, string> = {
    'example-list': 'examples/san-tower/runs/list',
    'example-detail': 'examples/san-tower/runs/detail',
    'example-settings': 'examples/san-tower/settings/form',
    'example-dashboard': 'examples/san-tower/home/dashboard',
    'example-first-run': 'examples/san-tower/auth/first-run',
    'example-sign-in': 'examples/san-tower/auth/sign-in',
    'example-products': 'examples/apotek-sehat/inventory/products',
    'example-product-detail': 'examples/apotek-sehat/inventory/product-detail',
    'example-manufacturers': 'examples/apotek-sehat/inventory/manufacturers',
    'example-suppliers': 'examples/apotek-sehat/inventory/suppliers',
    'example-categories': 'examples/apotek-sehat/inventory/categories',
    'example-warehouses': 'examples/apotek-sehat/inventory/warehouses',
    'example-stock': 'examples/apotek-sehat/inventory/stock',
    'example-import': 'examples/apotek-sehat/inventory/import',
    'example-pos': 'examples/apotek-sehat/selling/pos',
    'example-orders': 'examples/apotek-sehat/selling/orders',
    'example-prescriptions': 'examples/apotek-sehat/selling/prescriptions',
    'example-customers': 'examples/apotek-sehat/selling/customers',
    'example-purchases': 'examples/apotek-sehat/purchasing/purchases',
    'example-agreements': 'examples/apotek-sehat/purchasing/agreements',
    'example-cash-bank': 'examples/apotek-sehat/finance/cash-bank',
    'example-financial-statements': 'examples/apotek-sehat/finance/financial-statements',
    'example-shop-dashboard': 'examples/apotek-sehat/reports/dashboard',
    'example-analytics': 'examples/apotek-sehat/reports/analytics',
    'example-users': 'examples/apotek-sehat/admin/users',
    'example-shop-settings': 'examples/apotek-sehat/admin/settings',
    'example-profile': 'examples/apotek-sehat/admin/profile',
  };

  it('every app page lives at #/examples/<app>/<context>/<page>', () => {
    const examples = pages.filter((p) => p.group === 'examples').map((p) => p.slug);
    expect(examples).toHaveLength(27);
    for (const slug of examples) expect(slug).toMatch(/^examples\/[a-z-]+\/[a-z-]+\/[a-z-]+$/);
    expect(examples).toEqual(exampleIds.map((id) => `examples/${id}`));
    expect(new Set(examples).size).toBe(examples.length);
  });
  it.each(Object.entries(oldSlugs))('the old #/%s goes to #/%s', (old, slug) => {
    expect(slugs.has(old)).toBe(false);
    expect(redirectOf(old)).toBe(slug);
    expect(slugs.has(slug)).toBe(true);
  });
  it('every example page has an old address, and no two old ones share it', () => {
    const targets = Object.values(oldSlugs);
    expect([...targets].sort()).toEqual(exampleIds.map((id) => `examples/${id}`).sort());
  });
  it('an app or a context goes to its first page; pages and unknown slugs stay', () => {
    expect(redirectOf('examples')).toBe('examples/apotek-sehat/selling/pos');
    expect(redirectOf('examples/apotek-sehat')).toBe('examples/apotek-sehat/selling/pos');
    expect(redirectOf('examples/apotek-sehat/finance')).toBe('examples/apotek-sehat/finance/cash-bank');
    expect(redirectOf('examples/san-tower/runs')).toBe('examples/san-tower/runs/list');
    expect(redirectOf('examples/apotek-sehat/selling/pos')).toBeNull();
    expect(redirectOf('examples/nope')).toBeNull();
    expect(redirectOf('example-nope')).toBeNull();
    expect(redirectOf('data-table')).toBeNull();
  });
  it('an iframe keeps working under its old name (#/frame/products)', () => {
    expect(frameFromHash('#/frame/products?mode=dark&lang=id')).toEqual({
      name: 'apotek-sehat/inventory/products',
      mode: 'dark',
      lang: 'id',
    });
    expect(frameFromHash('#/frame/runs-list')?.name).toBe('san-tower/runs/list');
    expect(frameFromHash('#/frame/shop-dashboard?role=owner')?.name).toBe('apotek-sehat/reports/dashboard');
    expect(frameFromHash(frameHref('san-tower/runs/detail', 'light', 'en'))?.name).toBe('san-tower/runs/detail');
    expect(exampleOfOldName('stat-grid')).toBe('stat-grid');
  });
});
