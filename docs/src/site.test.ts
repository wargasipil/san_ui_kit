/// <reference types="node" />
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { colorModeScript } from '../../src/theme/colorMode';
import { siteMessages } from './messages';
import { pages, slugFromHash } from './routes';

// Checks on the docs site that need no browser: every page has its MDX file
// and nav text, every example is shown on a page, and index.html carries the
// kit's own colour mode script.

const dir = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const mdxFiles = readdirSync(dir('./pages')).filter((f) => f.endsWith('.mdx'));
const exampleFiles = readdirSync(dir('./examples')).filter((f) => f.endsWith('.tsx'));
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
    for (const [, slug] of allMdx.matchAll(/\]\(#\/([\w-]*)\)/g)) {
      expect(slugs.has(slugFromHash(`#/${slug}`)), slug).toBe(true);
    }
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
      const src = readFileSync(dir(`./examples/${f}`), 'utf8');
      expect(src, f).not.toMatch(/from '\.\.\/\.\.\/(\.\.\/)?src/);
    }
  });
});

describe('docs index.html', () => {
  it('has the same colour mode script as colorModeScript()', () => {
    const html = readFileSync(dir('../index.html'), 'utf8');
    expect(html).toContain(colorModeScript());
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
