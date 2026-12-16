/// <reference types="node" />
import { describe, expect, it } from 'vitest';
import { templateFiles, templateNames } from './appTemplates';
import { hrefOf, menuHref, menuPages } from './examples/apotek-sehat/reports/dashboard/dashboard';
import { activity, cashierTodos, ownerTodos } from './examples/apotek-sehat/reports/dashboard/data';
import { shopPages } from './examples/apotek-sehat/shared/links';
import { exampleIds, frameFromHash } from './routes';

// No dead links between the examples: every page one example links to
// (#/frame/<app>/<context>/<page>?..) is an example that exists.

const ids = new Set(exampleIds);

// target gives the example a frame link opens; null for any other link.
const target = (href: string) => frameFromHash(href.replace(/\?$/, ''))?.name ?? null;

describe('links between the examples', () => {
  it('every page the shop names is an example page', () => {
    for (const [page, id] of Object.entries(shopPages)) expect(ids.has(id), page).toBe(true);
  });

  it('every exampleHref and frame link in the examples names a page that exists', () => {
    const sources = new Map(templateNames.flatMap((n) => templateFiles(n)).map((f) => [f.path, f.source]));
    let seen = 0;
    for (const [path, source] of sources) {
      for (const [, page] of source.matchAll(/exampleHref\('([\w-]+)'/g)) {
        seen++;
        expect(Object.keys(shopPages), `${path}: ${page}`).toContain(page);
      }
      for (const [, name] of source.matchAll(/#\/frame\/([\w/-]+)/g)) {
        seen++;
        expect(ids.has(name), `${path}: ${name}`).toBe(true);
      }
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('the dashboard opens existing pages from its to-dos, activity and menu', () => {
    const links = [...ownerTodos, ...cashierTodos, ...activity].map((x) => hrefOf(x.link));
    const menu = menuPages.map((v) => menuHref(v)!);
    for (const href of [...links, ...menu]) expect(ids.has(target(href) ?? ''), href).toBe(true);
  });
});
