import { Button } from '@chakra-ui/react';
import { type Column, DataTable, DetailPage, EmptyState, useT } from '@wargasipil/san-ui-kit';
import { FolderPlusIcon, FolderTreeIcon } from 'lucide-react';
import { useMemo } from 'react';
import type { Category } from '../data';
import type { CatKey } from '../messages';
import { type CategoryRow, noteOf } from '../tree';
import { CategoryCell } from './CategoryCell';

type SubColumn = 'name' | 'note' | 'count';

export interface SubsPanelProps {
  group: Category;
  // subs are the group's sub-categories with their medicine counts.
  subs: readonly CategoryRow[];
  onOpen(c: Category): void;
  onAddSub(): void;
}

// SubsPanel is a group's Sub-categories tab: its sub-categories with their
// description and medicine count; a row opens the sub-category. Add
// sub-category sits beside the tab's title.
export function SubsPanel({ group, subs, onOpen, onAddSub }: SubsPanelProps) {
  const { t } = useT<CatKey>();
  const columns = useMemo<Column<CategoryRow, SubColumn>[]>(
    () => [
      { key: 'name', header: t('cat.col.name'), value: (r) => r.c.name, cell: (r) => <CategoryCell c={r.c} open={false} />, card: 'title' },
      { key: 'note', header: t('cat.col.note'), value: (r) => noteOf(r.c, t('cat.rx')) },
      { key: 'count', header: t('cat.col.count'), value: (r) => r.count, numeric: true },
    ],
    [t],
  );

  return (
    <DetailPage.Panel
      value="subs"
      actions={
        <Button size="sm" variant="outline" onClick={onAddSub}>
          <FolderPlusIcon />
          {t('cat.row.addSub')}
        </Button>
      }
    >
      <DataTable.Root<CategoryRow, SubColumn>
        rows={subs}
        columns={columns}
        rowKey={(r) => r.c.id}
        onRowClick={(r) => onOpen(r.c)}
        label={t('cat.sub.label', { name: group.name })}
        size="sm"
      >
        <DataTable.Table
          empty={
            <EmptyState.Root size="sm">
              <EmptyState.Indicator>
                <FolderTreeIcon />
              </EmptyState.Indicator>
              <EmptyState.Title>{t('cat.sub.empty')}</EmptyState.Title>
              <EmptyState.Description>{t('cat.sub.emptyHint')}</EmptyState.Description>
            </EmptyState.Root>
          }
        />
      </DataTable.Root>
    </DetailPage.Panel>
  );
}
