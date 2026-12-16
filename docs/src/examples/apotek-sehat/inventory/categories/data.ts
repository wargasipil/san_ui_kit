import type { Ymd } from '@wargasipil/san-ui-kit';

// Fake data of the shop's medicine categories: groups (golongan) with their
// sub-categories, two levels at most, and the medicines in each. An app
// loads them from its server. Every medicine, SKU, number and person here is
// made up; a group's medicine count is its own medicines plus its
// sub-categories', so the numbers on every page add up.

export type CatStatus = 'active' | 'archived';

export interface Category {
  id: string;
  name: string;
  // parent is the group's id for a sub-category; null for a group.
  parent: string | null;
  // note is the short description shown in the list ("Logo lingkaran hijau").
  note: string;
  // rx: medicines in it are sold only against a prescription.
  rx: boolean;
  status: CatStatus;
  added: Ymd;
  addedBy: string;
}

export interface Medicine {
  sku: string;
  name: string;
  // category is the id of the category the medicine sits in (a group or a sub).
  category: string;
  stock: number;
  // price is the selling price of one unit.
  price: number;
  // sold30 is how many units were sold in the last 30 days.
  sold30: number;
}

// The example's clock: an app uses the real one.
export const today: Ymd = { year: 2026, month: 12, day: 13 };

// Under LOW_STOCK units a medicine is low (amber); at 0 it is out (red).
export const LOW_STOCK = 20;

const opened: Ymd = { year: 2025, month: 3, day: 14 };

const cat = (id: string, name: string, parent: string | null, note = '', rx = false, added = opened): Category => ({
  id,
  name,
  parent,
  note,
  rx,
  status: 'active',
  added,
  addedBy: 'Rina',
});

export const startCategories: Category[] = [
  cat('otc', 'Obat bebas', null, 'Logo lingkaran hijau'),
  cat('otc-pain', 'Analgesik & antipiretik', 'otc'),
  cat('otc-cough', 'Batuk & flu', 'otc'),
  cat('otc-vit', 'Vitamin & suplemen', 'otc'),
  cat('rx', 'Obat keras', null, 'Logo huruf K', true),
  cat('rx-abx', 'Antibiotik', 'rx', '', true),
  cat('rx-bp', 'Antihipertensi', 'rx', '', true),
  cat('rx-dm', 'Antidiabetes', 'rx', '', true),
  cat('dev', 'Alat kesehatan', null, 'Izin edar AKL / AKD'),
  cat('dev-thermo', 'Termometer & tensimeter', 'dev'),
  cat('dev-wound', 'Perban & plester', 'dev'),
  cat('dev-mask', 'Masker & sarung tangan', 'dev', '', false, { year: 2025, month: 8, day: 2 }),
  cat('care', 'Kosmetik & perawatan', null),
  cat('care-skin', 'Perawatan kulit', 'care'),
  cat('care-baby', 'Perawatan bayi', 'care'),
  cat('care-scent', 'Parfum & deodoran', 'care', '', false, { year: 2026, month: 11, day: 20 }),
];

// The names each category's medicines are made from: a base name and the
// pack or strength that tells them apart.
const kinds: Record<string, [readonly string[], readonly string[]]> = {
  otc: [['Minyak kayu putih', 'Balsem otot', 'Obat tetes mata', 'Oralit'], ['60 ml']],
  'otc-pain': [
    ['Paracetamol', 'Ibuprofen', 'Asam mefenamat', 'Paracetamol sirup', 'Aspirin'],
    ['500 mg · isi 10', '500 mg · isi 100', '250 mg · isi 10', '400 mg · isi 10', '125 mg / 5 ml', '650 mg · isi 10', '200 mg · isi 20', '100 mg · isi 10'],
  ],
  'otc-cough': [
    ['Sirup batuk', 'Ambroxol', 'Pereda flu', 'Pelega tenggorokan', 'Dekongestan'],
    ['60 ml', '100 ml', '15 mg / 5 ml', 'isi 4', 'isi 10', 'isi 12', 'isi 20', 'isi 30', 'anak 60 ml', 'dewasa 100 ml', 'jeruk isi 8'],
  ],
  'otc-vit': [
    ['Vitamin C', 'Vitamin D3', 'Vitamin B kompleks', 'Zinc', 'Kalsium', 'Minyak ikan', 'Multivitamin anak', 'Zat besi'],
    ['isi 10', 'isi 20', 'isi 30', 'isi 60', 'isi 90', 'sirup 60 ml', 'sirup 100 ml', 'effervescent isi 10', 'tablet kunyah isi 30', 'kapsul isi 30', 'kapsul isi 60', 'gummy isi 30'],
  ],
  'rx-abx': [
    ['Amoxicillin', 'Cefadroxil', 'Ciprofloxacin', 'Azithromycin', 'Clindamycin', 'Cefixime', 'Doxycycline', 'Levofloxacin'],
    ['250 mg', '500 mg', 'sirup 60 ml', 'isi 10', 'isi 30', 'kapsul isi 10', 'drop 15 ml', 'forte isi 10'],
  ],
  'rx-bp': [
    ['Amlodipine', 'Captopril', 'Bisoprolol', 'Candesartan', 'Lisinopril', 'Valsartan'],
    ['5 mg', '10 mg', '12,5 mg', '25 mg', '2,5 mg', '8 mg', '16 mg', '80 mg'],
  ],
  'rx-dm': [['Metformin', 'Glibenclamide', 'Glimepiride', 'Acarbose', 'Pioglitazone'], ['500 mg', '850 mg', '1 mg', '2 mg', '5 mg', '15 mg']],
  'dev-thermo': [['Termometer digital', 'Termometer inframerah', 'Tensimeter digital', 'Tensimeter lengan'], ['standar', 'anak', 'premium']],
  'dev-wound': [
    ['Plester luka', 'Perban elastis', 'Kasa steril', 'Plester gulung', 'Plester cair'],
    ['isi 10', 'isi 20', 'isi 50', 'isi 100', '5 cm', '7,5 cm', '10 cm', '15 cm'],
  ],
  'dev-mask': [['Masker medis', 'Masker KN95', 'Sarung tangan lateks', 'Sarung tangan nitril'], ['isi 5', 'isi 10', 'isi 20', 'isi 50', 'isi 100', 'anak isi 10', 'S isi 50']],
  care: [['Kapas wajah', 'Cotton bud', 'Tisu basah'], ['isi 50']],
  'care-skin': [
    ['Pelembap', 'Tabir surya', 'Sabun wajah', 'Salep kulit', 'Losion tubuh', 'Krim jerawat'],
    ['30 g', '50 g', '100 ml', '200 ml', 'SPF 30', 'SPF 50'],
  ],
  'care-baby': [['Minyak telon', 'Bedak bayi', 'Sampo bayi', 'Krim ruam popok'], ['60 ml', '100 ml', '150 g', '50 g', 'isi ulang']],
};

// How many medicines each category holds directly (a group's own ones sit
// outside its sub-categories).
export const plannedCounts: Record<string, number> = {
  otc: 4,
  'otc-pain': 38,
  'otc-cough': 52,
  'otc-vit': 96,
  rx: 0,
  'rx-abx': 61,
  'rx-bp': 44,
  'rx-dm': 29,
  dev: 0,
  'dev-thermo': 12,
  'dev-wound': 40,
  'dev-mask': 26,
  care: 3,
  'care-skin': 34,
  'care-baby': 18,
  'care-scent': 0,
};

// medicinesIn makes a category's medicines, always the same for one id: a
// few low on stock, one in every 23 out of stock.
function medicinesIn(id: string, n: number, seed: number): Medicine[] {
  const [names, packs] = kinds[id] ?? [[], []];
  const prefix = id.replace(/[^a-z]/g, '').slice(0, 3).toUpperCase();
  return Array.from({ length: n }, (_, i) => {
    const name = `${names[i % names.length]} ${packs[Math.floor(i / names.length) % packs.length]}`;
    const k = i * 37 + seed * 11;
    const stock = k % 23 === 0 ? 0 : k % 7 === 0 ? 5 + (k % 13) : 24 + (k % 160);
    return {
      sku: `${prefix}-${String(seed * 100 + i + 1).padStart(4, '0')}`,
      name,
      category: id,
      stock,
      price: 4_500 + (k % 58) * 1_500,
      sold30: stock === 0 ? 0 : 3 + (k % 41),
    };
  });
}

export const startMedicines: Medicine[] = startCategories.flatMap((c, i) => medicinesIn(c.id, plannedCounts[c.id] ?? 0, i + 1));
