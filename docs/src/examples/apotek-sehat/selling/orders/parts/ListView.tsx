import { useBreakpointValue } from '@chakra-ui/react';
import {
  AppShell,
  type Column,
  DataTable,
  EmptyState,
  formatMoney,
  notify,
  PageHeader,
  QuickFilter,
  SummaryTiles,
  useT,
} from '@wargasipil/san-ui-kit';
import { ShoppingCartIcon } from 'lucide-react';
import { useMemo } from 'react';
import { type Sale, statusText, takings } from '../selling';
import { columnsOf } from '../columns';
import { phoneColumnsOf } from '../phoneColumns';
import { countsOf, inPeriod, type OrderFilter, type Period, type Quick, quicks, searchSale, shownSales } from '../filter';
import type { OrdersKey } from '../messages';
import type { SaleActions } from './RowMenu';
import { PhoneFilters } from './PhoneFilters';
import { FilterChips, FilterMenu, PeriodMenu, TableMenu } from './ToolbarParts';

export interface ListViewProps {
  sales: readonly Sale[];
  actions: SaleActions;
  period: Period;
  onPeriod(p: Period): void;
  quick: Quick;
  onQuick(q: Quick): void;
  filter: OrderFilter;
  onFilter(f: OrderFilter): void;
  onOpenPos(): void;
}

// ListView is the Orders page: the header with the solid Open cashier, four
// tiles for the period (sales, revenue, the average sale, items sold), then
// the list's white card: search, period and Filter on the left, "..." on the
// right, the quick status chips with their counts, the open table. Phones
// show two tiles (revenue, sales), Open cashier as a top-bar icon (it is not
// an add), search and one filter button (PhoneFilters) and a card per sale
// (phoneColumnsOf).
export function ListView(props: ListViewProps) {
  const { sales, actions, period, onPeriod, quick, onQuick, filter, onFilter, onOpenPos } = props;
  const { t, lang } = useT<OrdersKey>();
  const phone = useBreakpointValue({ base: true, md: false }, { ssr: false }) ?? false;
  const columns = useMemo<Column<Sale>[]>(
    () => (phone ? phoneColumnsOf({ t, lang }, actions) : columnsOf({ t, lang, actions })),
    [t, lang, actions, phone],
  );
  const inRange = useMemo(() => sales.filter((s) => inPeriod(s, period) && (!filter.pay || s.pay === filter.pay)), [sales, period, filter]);
  const counts = countsOf(inRange);
  const shown = useMemo(() => shownSales(sales, period, quick, filter), [sales, period, quick, filter]);
  const sum = takings(inRange);
  const open = { value: 'pos', label: t('ord.openPos'), icon: <ShoppingCartIcon />, onSelect: onOpenPos };
  const n = (v: number) => formatMoney(v, lang, { currency: '' });
  const exportCsv = () => notify(t('ord.exported', { n: shown.length }), 'success');

  return (
    <AppShell.Page>
      <PageHeader.Root>
        <PageHeader.Title>{t('ord.title')}</PageHeader.Title>
        <PageHeader.Description>{t('ord.description')}</PageHeader.Description>
        <PageHeader.Actions>
          <AppShell.PageActions main={open} phone="top" />
        </PageHeader.Actions>
      </PageHeader.Root>

      {phone ? (
        <SummaryTiles.Root mb="4" data-testid="orders-tiles">
          <SummaryTiles.Tile
            label={period === 'today' ? t('ord.tile.revenueToday') : t('ord.tile.revenue')}
            value={formatMoney(sum.total, lang)}
          />
          <SummaryTiles.Tile label={t('ord.tile.count')} value={n(sum.count)} />
        </SummaryTiles.Root>
      ) : (
        <SummaryTiles.Root mb="4" data-testid="orders-tiles">
          <SummaryTiles.Tile label={period === 'today' ? t('ord.tile.countToday') : t('ord.tile.count')} value={n(sum.count)} />
          <SummaryTiles.Tile label={t('ord.tile.revenue')} value={formatMoney(sum.total, lang)} />
          <SummaryTiles.Tile
            label={t('ord.tile.average')}
            value={formatMoney(sum.count ? Math.round(sum.total / sum.count / 100) * 100 : 0, lang)}
          />
          <SummaryTiles.Tile label={t('ord.tile.items')} value={n(sum.items)} />
        </SummaryTiles.Root>
      )}

      <DataTable.Root<Sale>
        rows={shown}
        columns={columns}
        rowKey={(s) => s.no}
        search={searchSale}
        defaultSort={{ key: 'no', desc: true }}
        onRowClick={(s) => actions.open(s)}
        label={t('ord.tableLabel')}
      >
        <DataTable.Toolbar>
          <DataTable.Search placeholder={t('ord.searchPlaceholder')} />
          <PhoneFilters period={period} onPeriod={onPeriod} filter={filter} onFilter={onFilter} onExport={exportCsv} />
          <PeriodMenu period={period} onPeriod={onPeriod} />
          <FilterMenu filter={filter} onFilter={onFilter} />
          <DataTable.Actions hideBelow="md">
            <TableMenu onExport={exportCsv} />
          </DataTable.Actions>
        </DataTable.Toolbar>
        <FilterChips filter={filter} onFilter={onFilter} />
        <QuickFilter
          label={t('ord.quick')}
          value={quick}
          onValueChange={({ value }) => onQuick(value as Quick)}
          items={quicks.map((q) => ({
            value: q,
            label: q === 'all' ? t('ord.quickAll') : statusText(t, q),
            count: counts[q],
            tone: q === 'unpaid' && counts.unpaid > 0 ? 'action' : 'plain',
          }))}
        />
        <DataTable.Table
          empty={
            <EmptyState.Root size="sm">
              <EmptyState.Title>{t('ord.empty')}</EmptyState.Title>
              <EmptyState.Description>{t('ord.emptyHint')}</EmptyState.Description>
            </EmptyState.Root>
          }
        />
        <DataTable.Pagination />
      </DataTable.Root>
    </AppShell.Page>
  );
}
