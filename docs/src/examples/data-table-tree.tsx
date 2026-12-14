import { chakra } from '@chakra-ui/react';
import { type Column, DataTable, SanIcon, textMatch, useT } from '@wargasipil/san-ui-kit';
import { FolderIcon, TagIcon } from 'lucide-react';
import { useMemo } from 'react';
import type { DemoKey } from '../demoMessages';

// tree nests the categories under their group: a chevron folds a group open
// or closed, the sort works among siblings, and a search keeps each match's
// group. A group's count is the sum of its sub-categories (made-up shop).

type Category = { id: string; parent?: string; en: string; id_: string; note?: [string, string]; n: number };
type Key = 'name' | 'note' | 'n';

const rx: [string, string] = ['Prescription only', 'Perlu resep'];
const categories: Category[] = [
  { id: 'otc', en: 'Over the counter', id_: 'Obat bebas', note: ['Green circle logo', 'Logo lingkaran hijau'], n: 186 },
  { id: 'pain', parent: 'otc', en: 'Pain & fever', id_: 'Analgesik & antipiretik', n: 38 },
  { id: 'cough', parent: 'otc', en: 'Cough & cold', id_: 'Batuk & flu', n: 52 },
  { id: 'vitamins', parent: 'otc', en: 'Vitamins & supplements', id_: 'Vitamin & suplemen', n: 96 },
  {
    id: 'hard',
    en: 'Prescription medicines',
    id_: 'Obat keras',
    note: ['Prescription only · K logo', 'Perlu resep · logo huruf K'],
    n: 134,
  },
  { id: 'abx', parent: 'hard', en: 'Antibiotics', id_: 'Antibiotik', note: rx, n: 61 },
  { id: 'bp', parent: 'hard', en: 'Blood pressure', id_: 'Antihipertensi', note: rx, n: 44 },
  { id: 'diabetes', parent: 'hard', en: 'Diabetes', id_: 'Antidiabetes', note: rx, n: 29 },
  { id: 'devices', en: 'Medical devices', id_: 'Alat kesehatan', n: 133 },
  { id: 'thermo', parent: 'devices', en: 'Thermometers', id_: 'Termometer', n: 12 },
  { id: 'bandages', parent: 'devices', en: 'Bandages & plasters', id_: 'Perban & plester', n: 121 },
  { id: 'care', en: 'Cosmetics & care', id_: 'Kosmetik & perawatan', n: 87 },
  { id: 'skin', parent: 'care', en: 'Skin care', id_: 'Perawatan kulit', n: 87 },
];

const search = textMatch<Category>((c) => [c.en, c.id_]);

export default function DataTableTree() {
  const { t, lang } = useT<DemoKey>();
  const columns = useMemo<Column<Category, Key>[]>(() => {
    const name = (c: Category) => (lang === 'id' ? c.id_ : c.en);
    return [
      {
        key: 'name',
        header: t('demo.tree.name'),
        value: name,
        // The app styles its group rows; the tree part adds no bold.
        cell: (c) => (
          <chakra.span display="inline-flex" alignItems="center" gap="2" fontWeight={c.parent ? 'normal' : 'semibold'}>
            <SanIcon icon={c.parent ? TagIcon : FolderIcon} size="sm" color="brand.fg" />
            {name(c)}
          </chakra.span>
        ),
      },
      { key: 'note', header: t('demo.tree.note'), value: (c) => c.note?.[lang === 'id' ? 1 : 0] },
      { key: 'n', header: t('demo.tree.products'), numeric: true, value: (c) => c.n },
    ];
  }, [t, lang]);
  return (
    <DataTable.Root
      rows={categories}
      columns={columns}
      rowKey={(c) => c.id}
      tree={{ parentOf: (c) => c.parent }}
      search={search}
      label={t('demo.tree.label')}
    />
  );
}
