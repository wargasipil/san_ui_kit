// What the product form offers to choose from: the categories (a copy of
// the Categories example's tree: groups and their sub-categories), the
// manufacturers and suppliers (the Manufacturers and Suppliers examples'
// names) and the shop's warehouses. An app loads these from its server; the
// examples run alone, so each keeps its own small copy.

export interface CategoryChoice {
  id: string;
  name: string;
  // parent is the group's id for a sub-category; null for a group.
  parent: string | null;
  // rx: its medicines are sold only against a prescription.
  rx: boolean;
}

const cat = (id: string, name: string, parent: string | null, rx = false): CategoryChoice => ({ id, name, parent, rx });

export const categories: readonly CategoryChoice[] = [
  cat('otc', 'Obat bebas', null),
  cat('otc-pain', 'Analgesik & antipiretik', 'otc'),
  cat('otc-cough', 'Batuk & flu', 'otc'),
  cat('otc-vit', 'Vitamin & suplemen', 'otc'),
  cat('rx', 'Obat keras', null, true),
  cat('rx-abx', 'Antibiotik', 'rx', true),
  cat('rx-bp', 'Antihipertensi', 'rx', true),
  cat('rx-dm', 'Antidiabetes', 'rx', true),
  cat('dev', 'Alat kesehatan', null),
  cat('dev-thermo', 'Termometer & tensimeter', 'dev'),
  cat('dev-wound', 'Perban & plester', 'dev'),
  cat('dev-mask', 'Masker & sarung tangan', 'dev'),
  cat('care', 'Kosmetik & perawatan', null),
  cat('care-skin', 'Perawatan kulit', 'care'),
  cat('care-baby', 'Perawatan bayi', 'care'),
  cat('care-scent', 'Parfum & deodoran', 'care'),
];

export const groups = categories.filter((c) => c.parent === null);
export const subCategories = categories.filter((c) => c.parent !== null);

const byId = (id: string) => categories.find((c) => c.id === id);

// categoryPath shows a sub-category with its group: "Obat keras › Antibiotik".
export function categoryPath(id: string): string {
  const c = byId(id);
  if (!c) return '';
  const g = c.parent === null ? undefined : byId(c.parent);
  return g ? `${g.name} › ${c.name}` : c.name;
}

// categoryName is the sub-category's own name (the list's column).
export const categoryName = (id: string) => byId(id)?.name ?? '';

// inCategory: the medicine's sub-category is this category, or sits under
// this group.
export function inCategory(sub: string, chosen: string): boolean {
  return sub === chosen || byId(sub)?.parent === chosen;
}

// needsRx is the category's selling rule, the default of the form's
// "Prescription only" switch.
export const needsRx = (id: string) => byId(id)?.rx ?? false;

export interface NamedChoice {
  code: string;
  name: string;
}

export const makers: readonly NamedChoice[] = [
  { code: 'PAB-001', name: 'Kimia Sehat Nusantara' },
  { code: 'PAB-002', name: 'Farma Nusantara' },
  { code: 'PAB-003', name: 'Medika Abadi' },
  { code: 'PAB-004', name: 'Sinar Bio Lab' },
  { code: 'PAB-005', name: 'Prima Husada Lestari' },
];

export const suppliers: readonly NamedChoice[] = [
  { code: 'PEM-001', name: 'Rimba Sehat Farma' },
  { code: 'PEM-002', name: 'Bening Medika Distribusi' },
  { code: 'PEM-003', name: 'Nusa Pelangi Grosir' },
  { code: 'PEM-004', name: 'Pelita Embun Farmasi' },
  { code: 'PEM-005', name: 'Karya Ombak Medika' },
];

// warehouses are the shop's places that hold stock.
export const warehouses: readonly NamedChoice[] = [
  { code: 'GDG-1', name: 'Gudang utama' },
  { code: 'ETL-1', name: 'Etalase depan' },
];
