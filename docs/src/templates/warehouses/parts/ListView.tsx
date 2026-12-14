import { useBreakpointValue } from '@chakra-ui/react';
import { AppShell, DataTable, icons, PageHeader, useT } from '@wargasipil/san-ui-kit';
import { ArrowLeftRightIcon } from 'lucide-react';
import { useMemo } from 'react';
import { columnsOf, type WarehouseRow, type WhColumn } from '../columns';
import type { WhKey } from '../messages';
import type { WarehouseActions } from './RowMenu';

export interface ListViewProps {
  rows: readonly WarehouseRow[];
  actions: WarehouseActions;
  onMove(): void;
  onAdd(): void;
}

// ListView is the Warehouses page: the header with Move stock (outline) and
// Add warehouse (the solid main action), then the open table of warehouses.
// A shop has a few of them, so there is no search or filter. A row opens the
// warehouse; Move stock is its fast button. On phones: cards, the title in
// the top bar, Add as the round + button and Move stock in the top bar's
// "...".
export function ListView({ rows, actions, onMove, onAdd }: ListViewProps) {
  const { t, lang } = useT<WhKey>();
  const phone = useBreakpointValue({ base: true, md: false }, { ssr: false }) ?? false;
  const columns = useMemo(() => columnsOf({ t, lang, actions, phone }), [t, lang, actions, phone]);
  const add = { value: 'add', label: t('wh.add'), icon: <icons.add />, onSelect: onAdd };
  const move = { value: 'move', label: t('wh.move'), icon: <ArrowLeftRightIcon />, onSelect: onMove };

  return (
    <AppShell.Page>
      <PageHeader.Root>
        <PageHeader.Title>{t('wh.title')}</PageHeader.Title>
        <PageHeader.Description>{t('wh.description', { n: rows.length })}</PageHeader.Description>
        <PageHeader.Actions>
          <AppShell.PageActions main={add} others={[move]} />
        </PageHeader.Actions>
      </PageHeader.Root>

      <DataTable.Root<WarehouseRow, WhColumn>
        rows={rows}
        columns={columns}
        rowKey={(r) => r.w.id}
        onRowClick={(r) => actions.open(r.w)}
        label={t('wh.tableLabel')}
      >
        <DataTable.Table />
      </DataTable.Root>
    </AppShell.Page>
  );
}
