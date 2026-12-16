// Links between the examples. An app links to another route here
// (/manufacturers/PAB-002); the docs run each example alone at
// #/frame/<app>/<context>/<page>?mode=..&lang=.., so a link opens the other
// example in the same frame, keeps the frame's colour mode and language, and
// passes what the route would carry (the manufacturer's code) as a parameter.

// shopPages names the shop's example pages (as an app names its routes) and
// where each lives in the docs: examples/<app>/<context>/<page>.
export const shopPages = {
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
  dashboard: 'apotek-sehat/reports/dashboard',
  analytics: 'apotek-sehat/reports/analytics',
  users: 'apotek-sehat/admin/users',
  settings: 'apotek-sehat/admin/settings',
  profile: 'apotek-sehat/admin/profile',
} as const;

export type ShopPage = keyof typeof shopPages;

function frameParams(): URLSearchParams {
  // No location while the page renders on a server (the docs' tests).
  if (typeof location === 'undefined') return new URLSearchParams();
  return new URLSearchParams(location.hash.split('?')[1] ?? '');
}

// exampleHref is the link to another page of the shop, with the given parameters.
export function exampleHref(page: ShopPage, params: Record<string, string>): string {
  const q = frameParams();
  for (const [k, v] of Object.entries(params)) q.set(k, v);
  return `#/frame/${shopPages[page]}?${q}`;
}

// exampleParam reads a parameter the link passed; null without one.
export function exampleParam(name: string): string | null {
  return frameParams().get(name);
}

// manufacturerHref is the link to one manufacturer's page.
export const manufacturerHref = (code: string) => exampleHref('manufacturers', { code });

// supplierHref is the link to one supplier's page, on a tab when given.
export const supplierHref = (code: string, tab?: string) => exampleHref('suppliers', tab ? { code, tab } : { code });

// customerHref is the link to one customer's page.
export const customerHref = (id: string) => exampleHref('customers', { id });

// categoryHref is the link to one category's page.
export const categoryHref = (id: string) => exampleHref('categories', { id });

// productHref is the link to one product's page (the Product detail example), named by its SKU.
export const productHref = (sku: string) => exampleHref('product-detail', { sku });

// userHref is the link to one user's page, on a tab when given.
export const userHref = (id: string, tab?: string) => exampleHref('users', tab ? { id, tab } : { id });

// warehouseHref is the link to one warehouse's page, on a tab when given.
export const warehouseHref = (id: string, tab?: string) => exampleHref('warehouses', tab ? { id, tab } : { id });

// purchaseHref is the link to one purchase order's page (the Purchase orders example).
export const purchaseHref = (no: string) => exampleHref('purchases', { no });

// newPurchaseHref opens the Create PO page, for a supplier when given.
export const newPurchaseHref = (supplier?: string) =>
  exampleHref('purchases', supplier ? { new: '1', supplier } : { new: '1' });

// agreementsHref is the link to the price agreements, of one supplier when given.
export const agreementsHref = (supplier?: string) => exampleHref('agreements', supplier ? { supplier } : {});

// dashboardHref is the link to the shop's dashboard, as a role when given
// ('owner' or 'cashier'; the example's role switch).
export const dashboardHref = (role?: string) => exampleHref('dashboard', role ? { role } : {});

// analyticsHref is the link to the Analytics page, on a view when given ('daily', 'products', 'users').
export const analyticsHref = (view?: string) => exampleHref('analytics', view ? { view } : {});

// settingsHref is the link to the shop settings, on a section when given ('general', 'backups', ...).
export const settingsHref = (section?: string) => exampleHref('settings', section ? { section } : {});

// profileHref is the link to the signed-in user's own profile (from the account menu).
export const profileHref = () => exampleHref('profile', {});

// importHref opens the Import example with the import of one kind ('products', 'stock', 'customers',
// 'suppliers') when given.
export const importHref = (kind?: string) => exampleHref('import', kind ? { kind } : {});

// StockPage is a page of the stock example: the batches, a stock count, the movements.
export type StockPage = 'batches' | 'counts' | 'movements';

// stockHref is the link to a page of the stock example; params narrow it (a
// warehouse, a medicine's SKU, a document's number).
export const stockHref = (page: StockPage, params: Record<string, string> = {}) =>
  exampleHref('stock', { page, ...params });
