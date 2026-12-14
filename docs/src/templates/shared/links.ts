// Links between the examples. An app links to another route here
// (/manufacturers/PAB-002); the docs run each example alone at
// #/frame/<name>?mode=..&lang=.., so a link opens the other example in the
// same frame, keeps the frame's colour mode and language, and passes what
// the route would carry (the manufacturer's code) as a parameter.

function frameParams(): URLSearchParams {
  // No location while the page renders on a server (the docs' tests).
  if (typeof location === 'undefined') return new URLSearchParams();
  return new URLSearchParams(location.hash.split('?')[1] ?? '');
}

// exampleHref is the link to another example, with the given parameters.
export function exampleHref(name: string, params: Record<string, string>): string {
  const q = frameParams();
  for (const [k, v] of Object.entries(params)) q.set(k, v);
  return `#/frame/${name}?${q}`;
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
