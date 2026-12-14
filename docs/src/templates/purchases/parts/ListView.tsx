import { useBreakpointValue } from '@chakra-ui/react';
import { AppShell, DataTable, EmptyState, notify, PageHeader, QuickFilter, useT } from '@wargasipil/san-ui-kit';
import { PlusIcon, SparklesIcon } from 'lucide-react';
import { useMemo } from 'react';
import { type BuyOrder, today } from '../buying';
import { columnsOf, type PoColumn } from '../columns';
import { countsOf, inView, type Period, type Quick, quicks, searchPo, shownOrders } from '../filter';
import type { PoKey } from '../messages';
import { statusText } from '../words';
import { PeriodMenu } from './PeriodMenu';
import { PhoneFilters } from './PhoneFilters';
import type { PoActions } from './RowMenu';
import { SupplierChip } from './SupplierChip';
import { SupplierMenu } from './SupplierMenu';
import { TableMenu } from './TableMenu';

export interface ListViewProps {
  orders: readonly BuyOrder[];
  actions: PoActions;
  period: Period;
  onPeriod(p: Period): void;
  quick: Quick;
  onQuick(q: Quick): void;
  supplier: string | null;
  onSupplier(code: string | null): void;
  onNew(): void;
  onRestock(): void;
}

// ListView is the Purchase orders page: the header with Restock suggestions
// (outline) and the solid Create PO, then the list's white card: search,
// period and Filter (supplier) on the left, "..." on the right, the quick
// chips with their counts (Needs action first and chosen at the start, amber
// while it holds any), the open table. Phones: Create PO is the round +
// button, Restock suggestions sits in the top bar's "...", and the toolbar is
// search plus one filter button (PhoneFilters).
export function ListView(props: ListViewProps) {
  const { orders, actions, period, onPeriod, quick, onQuick, supplier, onSupplier, onNew, onRestock } = props;
  const { t, lang } = useT<PoKey>();
  const phone = useBreakpointValue({ base: true, md: false }, { ssr: false }) ?? false;
  const columns = useMemo(() => columnsOf({ t, lang, actions, phone }), [t, lang, actions, phone]);
  const counts = countsOf(orders.filter((o) => inView(o, period, supplier, today)));
  const shown = useMemo(() => shownOrders(orders, period, quick, supplier, today), [orders, period, quick, supplier]);
  const add = { value: 'new', label: t('po.new'), icon: <PlusIcon />, onSelect: onNew };
  const restock = { value: 'restock', label: t('po.restock'), icon: <SparklesIcon />, onSelect: onRestock };
  const exportCsv = () => notify(t('po.exported', { n: shown.length }), 'success');

  return (
    <AppShell.Page>
      <PageHeader.Root>
        <PageHeader.Title>{t('po.title')}</PageHeader.Title>
        <PageHeader.Description>{t('po.description')}</PageHeader.Description>
        <PageHeader.Actions>
          <AppShell.PageActions main={add} others={[restock]} />
        </PageHeader.Actions>
      </PageHeader.Root>

      <DataTable.Root<BuyOrder, PoColumn>
        rows={shown}
        columns={columns}
        rowKey={(o) => o.no}
        search={searchPo}
        defaultSort={{ key: 'no', desc: true }}
        onRowClick={(o) => actions.open(o)}
        label={t('po.tableLabel')}
      >
        <DataTable.Toolbar>
          <DataTable.Search placeholder={t('po.search')} />
          <PhoneFilters period={period} onPeriod={onPeriod} supplier={supplier} onSupplier={onSupplier} onExport={exportCsv} />
          <PeriodMenu period={period} onPeriod={onPeriod} />
          <SupplierMenu supplier={supplier} onSupplier={onSupplier} />
          <DataTable.Actions hideBelow="md">
            <TableMenu onExport={exportCsv} />
          </DataTable.Actions>
        </DataTable.Toolbar>
        <SupplierChip supplier={supplier} onSupplier={onSupplier} />
        <QuickFilter
          label={t('po.quick')}
          value={quick}
          onValueChange={({ value }) => onQuick(value as Quick)}
          items={quicks.map((q) => ({
            value: q,
            label: q === 'action' ? t('po.quick.action') : statusText(t, q),
            count: counts[q],
            tone: q === 'action' && counts.action > 0 ? 'action' : 'plain',
          }))}
        />
        <DataTable.Table
          empty={
            <EmptyState.Root size="sm">
              <EmptyState.Title>{t('po.empty')}</EmptyState.Title>
              <EmptyState.Description>{t('po.emptyHint')}</EmptyState.Description>
            </EmptyState.Root>
          }
        />
        <DataTable.Pagination />
      </DataTable.Root>
    </AppShell.Page>
  );
}
