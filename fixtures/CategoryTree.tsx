import { chakra } from '@chakra-ui/react';
import { type Column, DataTable, type DataTableRootProps, SanIcon, textMatch, useT } from '@wargasipil/san-ui-kit';
import { FolderIcon, TagIcon } from 'lucide-react';
import { useMemo } from 'react';
import { type Category, categories } from './categories';
import type { StoryKey } from './storyMessages';

// The DataTable tree of the stories: made-up medicine categories, groups
// fold open, sub-categories under them.

type Key = 'name' | 'note' | 'products';
const parents = new Set(categories.map((c) => c.parent).filter(Boolean));

export type CategoryTreeProps = Partial<Omit<DataTableRootProps<Category, Key>, 'rows' | 'columns' | 'rowKey'>>;

export function CategoryTree(props: CategoryTreeProps) {
  const { t, lang } = useT<StoryKey>();
  const columns = useMemo<Column<Category, Key>[]>(
    () => [
      {
        key: 'name',
        header: t('story.tree.colName'),
        value: (c) => c.name[lang],
        cell: (c) => {
          const icon = parents.has(c.id) ? FolderIcon : TagIcon;
          return (
            <chakra.span display="inline-flex" alignItems="center" gap="2" fontWeight={c.parent ? 'normal' : 'semibold'}>
              <SanIcon icon={icon} size="sm" color="brand.fg" />
              {c.name[lang]}
            </chakra.span>
          );
        },
      },
      { key: 'note', header: t('story.tree.colNote'), value: (c) => c.note?.[lang], card: 'meta' },
      { key: 'products', header: t('story.tree.colProducts'), numeric: true, value: (c) => c.products },
    ],
    [t, lang],
  );
  const search = useMemo(() => textMatch<Category>((c) => [c.name.en, c.name.id]), []);
  return (
    <DataTable.Root<Category, Key>
      rows={categories}
      columns={columns}
      rowKey={(c) => c.id}
      tree={{ parentOf: (c) => c.parent }}
      search={search}
      label={t('story.tree.label')}
      {...props}
    />
  );
}
