import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { DocumentDemo } from '../../../fixtures/DocumentDemo';
import { SanProvider } from '../../SanProvider';

// A document's page (Detail pages rule 2): DetailPage.Root without tabs,
// DetailPage.Document with the lines on the left and the side on the right,
// each part a DetailPage.Card with its title row.

// The emotion <style> tags between the elements are left out.
const html = renderToString(
  createElement(SanProvider, { toaster: false, confirmHost: false }, createElement(DocumentDemo)),
).replace(/<style[^>]*>.*?<\/style>/gs, '');

describe('DetailPage.Document', () => {
  it('has no tabs: no rail and no chips', () => {
    expect(html).toContain('data-testid="detail-page"');
    expect(html).not.toContain('data-testid="detail-rail"');
    expect(html).not.toContain('data-testid="detail-chips"');
  });
  it('puts the lines first and the side after them', () => {
    const doc = html.indexOf('data-testid="detail-document"');
    const items = html.indexOf('data-testid="card-items"');
    const side = html.indexOf('data-testid="detail-document-side"');
    expect(doc).toBeGreaterThan(0);
    expect(items).toBeGreaterThan(doc);
    expect(side).toBeGreaterThan(items);
  });
  it('names each card by its h2 title, with the count after it', () => {
    const cards = [...html.matchAll(/<section[^>]*aria-labelledby="([^"]+)"/g)].map((m) => m[1]);
    expect(cards).toHaveLength(3);
    for (const id of cards) expect(html).toMatch(new RegExp(`<h2[^>]*id="${id}"`));
    expect(html).toMatch(/>Items<\/h2><span[^>]*data-testid="panel-count"[^>]*>3</);
  });
});
