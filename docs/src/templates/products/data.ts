import type { Ymd } from '@wargasipil/san-ui-kit';

// Fake data of the shop's medicines (the Products list). An app loads them
// from its server. Every SKU, barcode, price and stock number here is made
// up; the categories, manufacturers and suppliers are the ones of the other
// shop examples (see choices.ts).

export type ProdStatus = 'active' | 'archived';

// Unit is one way the medicine is sold: the first unit is the base unit
// ("satuan dasar"); each later one holds `contains` of the unit before it
// (a strip holds 10 tablets, a box 10 strips).
export interface Unit {
  name: string;
  contains: number;
  // price is the selling price of one of this unit.
  price: number;
}

export interface Product {
  sku: string;
  name: string;
  // category is the id of a sub-category ("rx-abx").
  category: string;
  barcode: string;
  units: Unit[];
  // stock is counted in the base unit.
  stock: number;
  // expiry is the nearest expiry date of the batches in stock; null when
  // there is no batch.
  expiry: Ymd | null;
  maker: string;
  supplier: string;
  // buyPrice is what one base unit costs the shop.
  buyPrice: number;
  rx: boolean;
  printLabel: boolean;
  note: string;
  // photo is the picture's file name; null shows the placeholder.
  photo: string | null;
  status: ProdStatus;
}

// The example's clock: the page shows the shop on Sunday 13 December 2026.
export const today: Ymd = { year: 2026, month: 12, day: 13 };

// Under LOW_STOCK base units a medicine is low (amber); at 0 it is out (red).
export const LOW_STOCK = 20;

const d = (year: number, month: number, day: number): Ymd => ({ year, month, day });

type UnitRow = [name: string, contains: number, price: number];

// rxGroups are the categories whose medicines need a prescription.
const rxOf = (category: string) => category.startsWith('rx-');

function med(
  sku: string,
  name: string,
  category: string,
  barcode: string,
  units: UnitRow[],
  stock: number,
  expiry: Ymd | null,
  maker: string,
  supplier: string,
  buyPrice: number,
): Product {
  return {
    sku,
    name,
    category,
    barcode,
    units: units.map(([n, contains, price]) => ({ name: n, contains, price })),
    stock,
    expiry,
    maker,
    supplier,
    buyPrice,
    rx: rxOf(category),
    printLabel: true,
    note: '',
    photo: null,
    status: 'active',
  };
}

// A strip of 10 and a box of 10 strips: the usual tablet packs.
const tabs = (unit: string, price: number): UnitRow[] => [
  [unit, 1, price],
  ['Strip', 10, price * 10],
  ['Box', 10, price * 100],
];

export const startProducts: Product[] = [
  med('PCT-500', 'Paracetamol 500 mg', 'otc-pain', '8991234500011', tabs('Tablet', 1_200), 1_240, d(2027, 1, 10), 'PAB-002', 'PEM-001', 800),
  med('IBU-400', 'Ibuprofen 400 mg', 'otc-pain', '8991234500028', tabs('Tablet', 1_000), 0, null, 'PAB-002', 'PEM-001', 650),
  med('ASM-500', 'Asam mefenamat 500 mg', 'otc-pain', '8991234500035', tabs('Tablet', 900), 420, d(2027, 9, 30), 'PAB-005', 'PEM-003', 550),
  med('PCS-120', 'Paracetamol sirup 120 mg/5 ml', 'otc-pain', '8991234500042', [['Botol', 1, 18_500], ['Dus', 12, 222_000]], 36, d(2027, 2, 2), 'PAB-002', 'PEM-001', 12_500),
  med('ASP-100', 'Aspirin 100 mg', 'otc-pain', '8991234500059', tabs('Tablet', 700), 260, d(2028, 3, 31), 'PAB-004', 'PEM-002', 420),
  med('AMB-030', 'Ambroxol 30 mg', 'otc-cough', '8991234500066', tabs('Tablet', 800), 310, d(2027, 6, 30), 'PAB-005', 'PEM-003', 480),
  med('SBA-100', 'Sirup batuk anak 100 ml', 'otc-cough', '8991234500073', [['Botol', 1, 24_000], ['Dus', 12, 288_000]], 48, d(2027, 2, 20), 'PAB-003', 'PEM-004', 16_000),
  med('DKG-060', 'Dekongestan 60 mg', 'otc-cough', '8991234500080', tabs('Tablet', 1_500), 14, d(2027, 4, 15), 'PAB-005', 'PEM-003', 950),
  med('PTG-008', 'Pelega tenggorokan isi 8', 'otc-cough', '8991234500097', [['Sachet', 1, 9_500], ['Box', 24, 228_000]], 72, d(2027, 11, 30), 'PAB-003', 'PEM-004', 6_200),
  med('VTC-500', 'Vitamin C 500 mg', 'otc-vit', '8991234500103', tabs('Tablet', 1_000), 880, d(2027, 8, 31), 'PAB-004', 'PEM-002', 600),
  med('VD3-1000', 'Vitamin D3 1000 IU', 'otc-vit', '8991234500110', [['Kapsul', 1, 2_500], ['Botol', 30, 75_000]], 150, d(2028, 1, 31), 'PAB-004', 'PEM-002', 1_600),
  med('ZNC-020', 'Zinc 20 mg', 'otc-vit', '8991234500127', tabs('Tablet', 1_800), 9, d(2027, 5, 31), 'PAB-001', 'PEM-005', 1_100),
  med('KAL-500', 'Kalsium 500 mg', 'otc-vit', '8991234500134', [['Tablet', 1, 1_300], ['Botol', 60, 78_000]], 540, d(2027, 2, 28), 'PAB-004', 'PEM-002', 800),
  med('MIK-1000', 'Minyak ikan 1000 mg', 'otc-vit', '8991234500141', [['Kapsul', 1, 1_900], ['Botol', 30, 57_000]], 0, null, 'PAB-003', 'PEM-004', 1_250),
  med('AMX-500', 'Amoxicillin 500 mg', 'rx-abx', '8991234500158', tabs('Kapsul', 2_500), 320, d(2027, 2, 14), 'PAB-001', 'PEM-002', 1_700),
  med('CFD-500', 'Cefadroxil 500 mg', 'rx-abx', '8991234500165', tabs('Kapsul', 3_800), 140, d(2027, 7, 31), 'PAB-001', 'PEM-002', 2_600),
  med('CPR-500', 'Ciprofloxacin 500 mg', 'rx-abx', '8991234500172', tabs('Tablet', 3_000), 95, d(2026, 12, 31), 'PAB-001', 'PEM-005', 2_000),
  med('AZT-500', 'Azithromycin 500 mg', 'rx-abx', '8991234500189', [['Tablet', 1, 15_000], ['Strip', 3, 45_000]], 6, d(2027, 10, 31), 'PAB-001', 'PEM-005', 10_500),
  med('AML-005', 'Amlodipine 5 mg', 'rx-bp', '8991234500196', tabs('Tablet', 1_100), 600, d(2028, 2, 29), 'PAB-002', 'PEM-001', 650),
  med('AML-010', 'Amlodipine 10 mg', 'rx-bp', '8991234500202', tabs('Tablet', 1_600), 420, d(2028, 2, 29), 'PAB-002', 'PEM-001', 950),
  med('CPT-025', 'Captopril 25 mg', 'rx-bp', '8991234500219', tabs('Tablet', 600), 18, d(2027, 1, 31), 'PAB-005', 'PEM-003', 350),
  med('BSP-005', 'Bisoprolol 5 mg', 'rx-bp', '8991234500226', tabs('Tablet', 2_200), 0, null, 'PAB-002', 'PEM-001', 1_450),
  med('MTF-500', 'Metformin 500 mg', 'rx-dm', '8991234500233', tabs('Tablet', 700), 1_020, d(2027, 12, 31), 'PAB-005', 'PEM-003', 400),
  med('GLB-005', 'Glibenclamide 5 mg', 'rx-dm', '8991234500240', tabs('Tablet', 500), 230, d(2027, 3, 1), 'PAB-005', 'PEM-003', 280),
  med('GLM-002', 'Glimepiride 2 mg', 'rx-dm', '8991234500257', tabs('Tablet', 2_000), 160, d(2027, 9, 30), 'PAB-001', 'PEM-005', 1_300),
  med('TMD-001', 'Termometer digital', 'dev-thermo', '8991234500264', [['Pcs', 1, 35_000]], 24, null, 'PAB-004', 'PEM-002', 24_000),
  med('TSD-001', 'Tensimeter digital', 'dev-thermo', '8991234500271', [['Unit', 1, 385_000]], 5, null, 'PAB-004', 'PEM-002', 290_000),
  med('PLS-010', 'Plester luka isi 10', 'dev-wound', '8991234500288', [['Pak', 1, 6_500], ['Box', 20, 130_000]], 130, d(2029, 6, 30), 'PAB-003', 'PEM-004', 4_000),
  med('KSS-016', 'Kasa steril 16 x 16', 'dev-wound', '8991234500295', [['Lembar', 1, 1_500], ['Pak', 10, 15_000]], 400, d(2028, 8, 31), 'PAB-003', 'PEM-004', 900),
  med('MSK-050', 'Masker medis', 'dev-mask', '8991234500301', [['Pcs', 1, 1_000], ['Box', 50, 50_000]], 1_500, d(2029, 1, 31), 'PAB-003', 'PEM-004', 600),
  med('TBS-050', 'Tabir surya SPF 50', 'care-skin', '8991234500318', [['Tube', 1, 68_000]], 22, d(2027, 1, 20), 'PAB-003', 'PEM-004', 47_000),
  med('SLK-010', 'Salep kulit 10 g', 'care-skin', '8991234500325', [['Tube', 1, 21_000], ['Dus', 12, 252_000]], 60, d(2027, 5, 31), 'PAB-005', 'PEM-003', 14_000),
  med('MTL-060', 'Minyak telon 60 ml', 'care-baby', '8991234500332', [['Botol', 1, 27_500], ['Dus', 24, 660_000]], 84, d(2028, 4, 30), 'PAB-003', 'PEM-004', 19_000),
];
