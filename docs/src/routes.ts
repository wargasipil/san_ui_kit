import type { ComponentType } from 'react';
import type { SiteKey } from './messages';

// The page list: order, group, nav label and the MDX file of each page.
// The URL of a page is #/<slug>; the introduction is #/.

// The groups follow the kit's layers: components use only the theme, patterns
// combine components, layouts arrange pages. Examples are whole app pages
// built from all of them (docs/src/examples/<app>/<context>/<page>).
export type Group = 'start' | 'foundations' | 'components' | 'patterns' | 'layouts' | 'examples';
export const groups: readonly Group[] = ['start', 'foundations', 'components', 'patterns', 'layouts', 'examples'];

// The app page examples, in menu order: one folder per page at
// docs/src/examples/<app>/<context>/<page>, shown at #/examples/<app>/<context>/<page>.
// The sidebar shows each app as a heading and its contexts as parents.
export interface ExampleContext {
  context: string;
  pages: readonly string[];
}

export interface ExampleApp {
  app: string;
  contexts: readonly ExampleContext[];
}

export const exampleApps: readonly ExampleApp[] = [
  {
    app: 'apotek-sehat',
    contexts: [
      { context: 'selling', pages: ['pos', 'orders', 'prescriptions', 'customers'] },
      {
        context: 'inventory',
        pages: ['products', 'product-detail', 'categories', 'manufacturers', 'suppliers', 'warehouses', 'stock', 'import'],
      },
      { context: 'purchasing', pages: ['purchases', 'agreements'] },
      { context: 'finance', pages: ['cash-bank', 'financial-statements'] },
      { context: 'reports', pages: ['dashboard', 'analytics'] },
      { context: 'admin', pages: ['users', 'settings', 'profile'] },
    ],
  },
  {
    app: 'san-tower',
    contexts: [
      { context: 'home', pages: ['dashboard'] },
      { context: 'runs', pages: ['list', 'detail'] },
      { context: 'settings', pages: ['form'] },
      { context: 'auth', pages: ['sign-in', 'first-run'] },
    ],
  },
];

// exampleIds lists every app page example as <app>/<context>/<page>.
export const exampleIds: readonly string[] = exampleApps.flatMap(({ app, contexts }) =>
  contexts.flatMap(({ context, pages }) => pages.map((page) => `${app}/${context}/${page}`)),
);

function examplePages(): PageInfo[] {
  return exampleIds.map((id) => ({ slug: `examples/${id}`, group: 'examples', title: `page.examples/${id}` as SiteKey }));
}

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
  ...examplePages(),
];

export const homeSlug = 'introduction';

// The examples' old names, from before they were grouped by app and context:
// the folder name an iframe used (#/frame/products) and the page's slug
// (#/example-products). Old links still work: they go to the new address.
const oldExampleNames: Record<string, string> = {
  pos: 'apotek-sehat/selling/pos',
  orders: 'apotek-sehat/selling/orders',
  prescriptions: 'apotek-sehat/selling/prescriptions',
  customers: 'apotek-sehat/selling/customers',
  products: 'apotek-sehat/inventory/products',
  'product-detail': 'apotek-sehat/inventory/product-detail',
  categories: 'apotek-sehat/inventory/categories',
  manufacturers: 'apotek-sehat/inventory/manufacturers',
  suppliers: 'apotek-sehat/inventory/suppliers',
  warehouses: 'apotek-sehat/inventory/warehouses',
  stock: 'apotek-sehat/inventory/stock',
  import: 'apotek-sehat/inventory/import',
  purchases: 'apotek-sehat/purchasing/purchases',
  agreements: 'apotek-sehat/purchasing/agreements',
  'cash-bank': 'apotek-sehat/finance/cash-bank',
  'financial-statements': 'apotek-sehat/finance/financial-statements',
  'shop-dashboard': 'apotek-sehat/reports/dashboard',
  analytics: 'apotek-sehat/reports/analytics',
  users: 'apotek-sehat/admin/users',
  'shop-settings': 'apotek-sehat/admin/settings',
  profile: 'apotek-sehat/admin/profile',
  'runs-list': 'san-tower/runs/list',
  'run-detail': 'san-tower/runs/detail',
  dashboard: 'san-tower/home/dashboard',
  'settings-form': 'san-tower/settings/form',
  'sign-in': 'san-tower/auth/sign-in',
  'first-run': 'san-tower/auth/first-run',
};

const oldExampleSlugs: Record<string, string> = {
  'example-list': 'runs-list',
  'example-detail': 'run-detail',
  'example-settings': 'settings-form',
};

// exampleOfOldName gives the <app>/<context>/<page> of an example's old
// iframe name; any other name comes back as it is.
export function exampleOfOldName(name: string): string {
  return oldExampleNames[name] ?? name;
}

// redirectOf gives the slug an old or partial address now lives at: an old
// example slug (example-products), or an app or a context of the examples
// (examples/apotek-sehat, examples/apotek-sehat/selling: its first page).
// null when the slug is a page as it is or unknown.
export function redirectOf(slug: string): string | null {
  if (slug.startsWith('example-')) {
    const name = oldExampleSlugs[slug] ?? slug.slice('example-'.length);
    const id = oldExampleNames[name];
    return id ? `examples/${id}` : null;
  }
  if ((slug === 'examples' || slug.startsWith('examples/')) && !exampleIds.includes(slug.slice('examples/'.length))) {
    const first = exampleIds.find((id) => `examples/${id}`.startsWith(`${slug}/`));
    return first ? `examples/${first}` : null;
  }
  return null;
}

// Each page is its own chunk, loaded when it is first opened.
type PageModule = { default: ComponentType<{ components?: Record<string, unknown> }> };
const files = import.meta.glob<PageModule>('./pages/**/*.mdx');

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
// layout's real breakpoints apply: #/frame/<example>?mode=dark&lang=id, where
// <example> is a small example's name or an app page's <app>/<context>/<page>.
export interface FrameRoute {
  name: string;
  mode: 'light' | 'dark';
  lang: 'en' | 'id';
}

export function frameFromHash(hash: string): FrameRoute | null {
  const m = /^#\/frame\/([\w/-]+)(?:\?(.*))?$/.exec(hash);
  if (!m) return null;
  const q = new URLSearchParams(m[2] ?? '');
  return { name: exampleOfOldName(m[1]), mode: q.get('mode') === 'dark' ? 'dark' : 'light', lang: q.get('lang') === 'id' ? 'id' : 'en' };
}

export function frameHref(name: string, mode: string, lang: string): string {
  return `#/frame/${name}?mode=${mode}&lang=${lang}`;
}
