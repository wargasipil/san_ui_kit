import { Button, useBreakpointValue } from '@chakra-ui/react';
import { AppShell, DataTable, type DataTableGroups, icons, PageHeader, useT } from '@wargasipil/san-ui-kit';
import { ArrowLeftRightIcon } from 'lucide-react';
import { useMemo } from 'react';
import { type AccountColumn, type AccountRow, columnsOf } from '../columns';
import { accountTypes } from '../data';
import type { Totals } from '../ledger';
import type { CashKey } from '../messages';
import type { AccountActions } from './AccountMenu';
import { TotalsBar } from './TotalsBar';

export interface ListViewProps {
  // shop is the shop's name, for the page's description.
  shop: string;
  rows: readonly AccountRow[];
  totals: Totals;
  actions: AccountActions;
  onMove(): void;
  onAdd(): void;
}

// ListView is the Cash & bank page: the header with Move money (outline) and
// Add account (the solid main action), the totals, then the open table of
// accounts under a heading per type (DataTable's groups). A row opens the
// account. On phones: cards per type, Add in the top bar and Move money in
// its "..." menu.
export function ListView({ shop, rows, totals, actions, onMove, onAdd }: ListViewProps) {
  const { t, lang } = useT<CashKey>();
  const phone = useBreakpointValue({ base: true, md: false }, { ssr: false }) ?? false;
  const columns = useMemo(() => columnsOf({ t, lang, actions, phone }), [t, lang, actions, phone]);
  const groups = useMemo<DataTableGroups<AccountRow>>(
    () => ({ of: (r) => r.account.type, order: accountTypes, label: (type) => t(`cash.group.${type}` as CashKey) }),
    [t],
  );
  const add = { value: 'add', label: t('cash.addAccount'), icon: <icons.add />, onSelect: onAdd };
  const move = { value: 'move', label: t('cash.move'), icon: <ArrowLeftRightIcon />, onSelect: onMove };

  return (
    <AppShell.Page>
      <PageHeader.Root>
        <PageHeader.Title>{t('cash.title')}</PageHeader.Title>
        <PageHeader.Description>{t('cash.description', { shop })}</PageHeader.Description>
        <PageHeader.Actions>
          {phone ? (
            <AppShell.PageActions main={add} more={[move]} phoneOnly />
          ) : (
            <>
              <Button size="sm" variant="outline" onClick={onMove} data-testid="move-money">
                <ArrowLeftRightIcon />
                {t('cash.move')}
              </Button>
              <AppShell.PageActions main={add} />
            </>
          )}
        </PageHeader.Actions>
      </PageHeader.Root>

      <TotalsBar totals={totals} />

      <DataTable.Root<AccountRow, AccountColumn>
        rows={rows}
        columns={columns}
        rowKey={(r) => r.account.id}
        groups={groups}
        onRowClick={(r) => actions.open(r.account)}
        label={t('cash.tableLabel')}
      >
        <DataTable.Table />
      </DataTable.Root>
    </AppShell.Page>
  );
}
