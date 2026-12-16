import { Badge, Button, chakra } from '@chakra-ui/react';
import { type Column, DataTable, icons, SettingsPage, useT } from '@wargasipil/san-ui-kit';
import { useMemo } from 'react';
import type { Branch } from '../data';
import type { SsetPageKey } from '../messages';

export interface BranchesSectionProps {
  branches: readonly Branch[];
  onAdd(): void;
}

type BranchColumn = 'name' | 'address';

// BranchesSection is Settings > Branches: the shop's branches in a small
// table (the main one marked), Add branch on the right of the title. A new
// branch is added at once through its dialog, not with the page's Save.
export function BranchesSection({ branches, onAdd }: BranchesSectionProps) {
  const { t } = useT<SsetPageKey>();
  const columns = useMemo<Column<Branch, BranchColumn>[]>(
    () => [
      {
        key: 'name',
        header: t('sset.br.col.name'),
        value: (b) => b.name,
        card: 'title',
        cell: (b) => (
          <chakra.span display="inline-flex" alignItems="center" gap="2" fontWeight="medium">
            {b.name}
            {b.main && (
              <Badge size="sm" colorPalette="brand" variant="subtle">
                {t('sset.br.main')}
              </Badge>
            )}
          </chakra.span>
        ),
      },
      { key: 'address', header: t('sset.br.col.address'), value: (b) => b.address, cell: (b) => b.address || '–' },
    ],
    [t],
  );

  return (
    <SettingsPage.Card
      title={t('sset.sec.branches')}
      description={t('sset.br.text')}
      actions={
        <Button size="sm" variant="outline" onClick={onAdd} data-testid="sset-branch-add">
          <icons.add aria-hidden="true" />
          {t('sset.br.add')}
        </Button>
      }
    >
      <DataTable.Root<Branch, BranchColumn> rows={branches} columns={columns} rowKey={(b) => b.id} label={t('sset.br.label')}>
        <DataTable.Table />
      </DataTable.Root>
    </SettingsPage.Card>
  );
}
