import type { ComponentType } from 'react';
import type { SiteKey } from './messages';

// The page list: order, group, nav label and the MDX file of each page.
// The URL of a page is #/<slug>; the introduction is #/.

// The groups follow the kit's layers: components use only the theme, patterns
// combine components, layouts arrange pages. Examples are whole app pages
// built from all of them (docs/src/templates).
export type Group = 'start' | 'foundations' | 'components' | 'patterns' | 'layouts' | 'examples';
export const groups: readonly Group[] = ['start', 'foundations', 'components', 'patterns', 'layouts', 'examples'];

export interface PageInfo {
  slug: string;
  group: Group;
  title: SiteKey;
}

export const pages: readonly PageInfo[] = [
  { slug: 'introduction', group: 'start', title: 'page.introduction' },
  { slug: 'guidelines', group: 'start', title: 'page.guidelines' },
  { slug: 'getting-started', group: 'start', title: 'page.getting-started' },
  { slug: 'colours', group: 'foundations', title: 'page.colours' },
  { slug: 'typography', group: 'foundations', title: 'page.typography' },
  { slug: 'icons', group: 'foundations', title: 'page.icons' },
  { slug: 'loading', group: 'foundations', title: 'page.loading' },
  { slug: 'dates', group: 'foundations', title: 'page.dates' },
  { slug: 'i18n', group: 'foundations', title: 'page.i18n' },
  { slug: 'theming', group: 'foundations', title: 'page.theming' },
  { slug: 'status-badge', group: 'components', title: 'page.status-badge' },
  { slug: 'empty-state', group: 'components', title: 'page.empty-state' },
  { slug: 'code-block', group: 'components', title: 'page.code-block' },
  { slug: 'stat', group: 'components', title: 'page.stat' },
  { slug: 'theme-switch', group: 'components', title: 'page.theme-switch' },
  { slug: 'language-switch', group: 'components', title: 'page.language-switch' },
  { slug: 'toast', group: 'components', title: 'page.toast' },
  { slug: 'avatar', group: 'components', title: 'page.avatar' },
  { slug: 'back-button', group: 'components', title: 'page.back-button' },
  { slug: 'search-input', group: 'components', title: 'page.search-input' },
  { slug: 'money-input', group: 'components', title: 'page.money-input' },
  { slug: 'count-badge', group: 'components', title: 'page.count-badge' },
  { slug: 'busy-button', group: 'components', title: 'page.busy-button' },
  { slug: 'form-alert', group: 'components', title: 'page.form-alert' },
  { slug: 'password-input', group: 'components', title: 'page.password-input' },
  { slug: 'code-input', group: 'components', title: 'page.code-input' },
  { slug: 'resend-code', group: 'components', title: 'page.resend-code' },
  { slug: 'step-bar', group: 'components', title: 'page.step-bar' },
  { slug: 'terms-checkbox', group: 'components', title: 'page.terms-checkbox' },
  { slug: 'date-picker', group: 'components', title: 'page.date-picker' },
  { slug: 'time-picker', group: 'components', title: 'page.time-picker' },
  { slug: 'date-time-picker', group: 'components', title: 'page.date-time-picker' },
  { slug: 'date-range-picker', group: 'components', title: 'page.date-range-picker' },
  { slug: 'warning-bar', group: 'components', title: 'page.warning-bar' },
  { slug: 'summary-tiles', group: 'components', title: 'page.summary-tiles' },
  { slug: 'bar-chart', group: 'components', title: 'page.bar-chart' },
  { slug: 'fact-list', group: 'components', title: 'page.fact-list' },
  { slug: 'quick-filter', group: 'components', title: 'page.quick-filter' },
  { slug: 'page-header', group: 'patterns', title: 'page.page-header' },
  { slug: 'confirm-dialog', group: 'patterns', title: 'page.confirm-dialog' },
  { slug: 'data-table', group: 'patterns', title: 'page.data-table' },
  { slug: 'notifications', group: 'patterns', title: 'page.notifications' },
  { slug: 'account', group: 'patterns', title: 'page.account' },
  { slug: 'san-form', group: 'patterns', title: 'page.san-form' },
  { slug: 'job-dialog', group: 'patterns', title: 'page.job-dialog' },
  { slug: 'form-dialog', group: 'patterns', title: 'page.form-dialog' },
  { slug: 'form-page', group: 'patterns', title: 'page.form-page' },
  { slug: 'import-dialog', group: 'patterns', title: 'page.import-dialog' },
  { slug: 'google-sign-in', group: 'patterns', title: 'page.google-sign-in' },
  { slug: 'google-newcomer', group: 'patterns', title: 'page.google-newcomer' },
  { slug: 'statement', group: 'patterns', title: 'page.statement' },
  { slug: 'app-shell', group: 'layouts', title: 'page.app-shell' },
  { slug: 'auth-layout', group: 'layouts', title: 'page.auth-layout' },
  { slug: 'detail-page', group: 'layouts', title: 'page.detail-page' },
  { slug: 'settings-page', group: 'layouts', title: 'page.settings-page' },
  { slug: 'example-list', group: 'examples', title: 'page.example-list' },
  { slug: 'example-detail', group: 'examples', title: 'page.example-detail' },
  { slug: 'example-products', group: 'examples', title: 'page.example-products' },
  { slug: 'example-product-detail', group: 'examples', title: 'page.example-product-detail' },
  { slug: 'example-manufacturers', group: 'examples', title: 'page.example-manufacturers' },
  { slug: 'example-suppliers', group: 'examples', title: 'page.example-suppliers' },
  { slug: 'example-customers', group: 'examples', title: 'page.example-customers' },
  { slug: 'example-categories', group: 'examples', title: 'page.example-categories' },
  { slug: 'example-pos', group: 'examples', title: 'page.example-pos' },
  { slug: 'example-orders', group: 'examples', title: 'page.example-orders' },
  { slug: 'example-prescriptions', group: 'examples', title: 'page.example-prescriptions' },
  { slug: 'example-warehouses', group: 'examples', title: 'page.example-warehouses' },
  { slug: 'example-stock', group: 'examples', title: 'page.example-stock' },
  { slug: 'example-purchases', group: 'examples', title: 'page.example-purchases' },
  { slug: 'example-agreements', group: 'examples', title: 'page.example-agreements' },
  { slug: 'example-users', group: 'examples', title: 'page.example-users' },
  { slug: 'example-cash-bank', group: 'examples', title: 'page.example-cash-bank' },
  { slug: 'example-financial-statements', group: 'examples', title: 'page.example-financial-statements' },
  { slug: 'example-shop-dashboard', group: 'examples', title: 'page.example-shop-dashboard' },
  { slug: 'example-analytics', group: 'examples', title: 'page.example-analytics' },
  { slug: 'example-shop-settings', group: 'examples', title: 'page.example-shop-settings' },
  { slug: 'example-profile', group: 'examples', title: 'page.example-profile' },
  { slug: 'example-import', group: 'examples', title: 'page.example-import' },
  { slug: 'example-settings', group: 'examples', title: 'page.example-settings' },
  { slug: 'example-dashboard', group: 'examples', title: 'page.example-dashboard' },
  { slug: 'example-first-run', group: 'examples', title: 'page.example-first-run' },
  { slug: 'example-sign-in', group: 'examples', title: 'page.example-sign-in' },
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

// anchorFromHash gives the section of a page link: "#/guidelines#5-layout"
// -> "5-layout" (the id of that heading); null without one.
export function anchorFromHash(hash: string): string | null {
  const m = /^#\/[^#]*#([\w-]+)$/.exec(hash);
  return m ? m[1] : null;
}

export function hrefOf(slug: string): string {
  return slug === homeSlug ? '#/' : `#/${slug}`;
}

// A live example can run alone in an iframe (Example's `frame`), so the
// layout's real breakpoints apply: #/frame/<example>?mode=dark&lang=id.
export interface FrameRoute {
  name: string;
  mode: 'light' | 'dark';
  lang: 'en' | 'id';
}

export function frameFromHash(hash: string): FrameRoute | null {
  const m = /^#\/frame\/([\w-]+)(?:\?(.*))?$/.exec(hash);
  if (!m) return null;
  const q = new URLSearchParams(m[2] ?? '');
  return { name: m[1], mode: q.get('mode') === 'dark' ? 'dark' : 'light', lang: q.get('lang') === 'id' ? 'id' : 'en' };
}

export function frameHref(name: string, mode: string, lang: string): string {
  return `#/frame/${name}?mode=${mode}&lang=${lang}`;
}
