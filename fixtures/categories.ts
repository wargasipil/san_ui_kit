import type { Lang } from '@wargasipil/san-ui-kit';

// Made-up medicine categories for the DataTable tree stories: groups that
// fold open, sub-categories under them, and one sub-sub-category. A group's
// product count is the sum of its sub-categories.

export interface Category {
  id: string;
  parent?: string;
  name: Record<Lang, string>;
  note?: Record<Lang, string>;
  products: number;
}

type Note = Category['note'];
const rx: Note = { en: 'Prescription only', id: 'Perlu resep' };
const cat = (id: string, parent: string | undefined, en: string, idName: string, products: number, note?: Note) =>
  ({ id, parent, name: { en, id: idName }, note, products }) satisfies Category;

export const categories: Category[] = [
  cat('otc', undefined, 'Over the counter', 'Obat bebas', 186, { en: 'Green circle logo', id: 'Logo lingkaran hijau' }),
  cat('pain', 'otc', 'Pain & fever', 'Analgesik & antipiretik', 38),
  cat('cough', 'otc', 'Cough & cold', 'Batuk & flu', 52),
  cat('vitamins', 'otc', 'Vitamins & supplements', 'Vitamin & suplemen', 96),
  cat('hard', undefined, 'Prescription medicines', 'Obat keras', 134, {
    en: 'Prescription only · K logo',
    id: 'Perlu resep · logo huruf K',
  }),
  cat('antibiotics', 'hard', 'Antibiotics', 'Antibiotik', 61, rx),
  cat('oral-abx', 'antibiotics', 'Oral antibiotics', 'Antibiotik oral', 61, rx),
  cat('bp', 'hard', 'Blood pressure', 'Antihipertensi', 44, rx),
  cat('diabetes', 'hard', 'Diabetes', 'Antidiabetes', 29, rx),
  cat('devices', undefined, 'Medical devices', 'Alat kesehatan', 133),
  cat('thermo', 'devices', 'Thermometers', 'Termometer', 12),
  cat('bandages', 'devices', 'Bandages & plasters', 'Perban & plester', 121),
  cat('care', undefined, 'Cosmetics & care', 'Kosmetik & perawatan', 87),
  cat('skin', 'care', 'Skin care', 'Perawatan kulit', 87),
];
