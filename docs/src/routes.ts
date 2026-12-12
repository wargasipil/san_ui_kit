import type { ComponentType } from 'react';
import type { SiteKey } from './messages';

// The page list: order, group, nav label and the MDX file of each page.
// The URL of a page is #/<slug>; the introduction is #/.

export type Group = 'start' | 'foundations' | 'components';

export interface PageInfo {
  slug: string;
  group: Group;
  title: SiteKey;
}

export const pages: readonly PageInfo[] = [
  { slug: 'introduction', group: 'start', title: 'page.introduction' },
  { slug: 'getting-started', group: 'start', title: 'page.getting-started' },
  { slug: 'colours', group: 'foundations', title: 'page.colours' },
  { slug: 'typography', group: 'foundations', title: 'page.typography' },
  { slug: 'i18n', group: 'foundations', title: 'page.i18n' },
  { slug: 'app-shell', group: 'components', title: 'page.app-shell' },
  { slug: 'theme-switch', group: 'components', title: 'page.theme-switch' },
  { slug: 'language-switch', group: 'components', title: 'page.language-switch' },
  { slug: 'toast', group: 'components', title: 'page.toast' },
  { slug: 'status-badge', group: 'components', title: 'page.status-badge' },
  { slug: 'empty-state', group: 'components', title: 'page.empty-state' },
  { slug: 'confirm-dialog', group: 'components', title: 'page.confirm-dialog' },
  { slug: 'page-header', group: 'components', title: 'page.page-header' },
  { slug: 'code-block', group: 'components', title: 'page.code-block' },
  { slug: 'stat', group: 'components', title: 'page.stat' },
  { slug: 'data-table', group: 'components', title: 'page.data-table' },
];

export const homeSlug = 'introduction';

// Each page is its own chunk, loaded when it is first opened.
type PageModule = { default: ComponentType<{ components?: Record<string, unknown> }> };
const files = import.meta.glob<PageModule>('./pages/*.mdx');

export function pageLoader(slug: string): (() => Promise<PageModule>) | undefined {
  return files[`./pages/${slug}.mdx`];
}

// slugFromHash turns "#/data-table" (or "#/data-table?x") into "data-table";
// an empty hash is the introduction.
export function slugFromHash(hash: string): string {
  const path = hash.replace(/^#\/?/, '').split(/[?#]/)[0].replace(/\/+$/, '');
  return path === '' ? homeSlug : path;
}

export function hrefOf(slug: string): string {
  return slug === homeSlug ? '#/' : `#/${slug}`;
}
