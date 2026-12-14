import { useBreakpointValue } from '@chakra-ui/react';
import { AppShell, DetailPage, textMatch, useT } from '@wargasipil/san-ui-kit';
import { type MouseEvent, useMemo } from 'react';
import { stockHref } from '../links';
import { type Warehouse, medicineOf } from '../data';
import { type HeaderHandlers, headerActions, tabsOf } from '../detail';
import { number } from '../format';
import { type Move, movesOf } from '../history';
import { countColumns, movementColumns, moveColumns } from '../historyColumns';
import type { WhKey } from '../messages';
import { batchRowsOf, countsOf } from '../stock';
import { batchColumns, stockColumns } from '../stockColumns';
import type { WarehouseStore } from '../useWarehouses';
import { lineOf } from '../columns';
import { MainBadge } from './MainBadge';
import { SummaryPanel } from './SummaryPanel';
import { TablePanel } from './TablePanel';
import { WarehouseIcon } from './WarehouseIcon';

export interface DetailViewProps {
  w: Warehouse;
  store: WarehouseStore;
  tab: string;
  onTabChange(tab: string): void;
  handlers: HeaderHandlers;
  onConfirm(m: Move): unknown;
  onBack(): void;
}

const byName = textMatch((r: { sku: string }) => [medicineOf(r.sku).name, r.sku]);

// DetailView is one warehouse's page (guidelines section 5, "Detail pages"):
// the header (type icon, name with "Main", "type · address · n medicines",
// Start stock count, Move stock, "..."), the rail with Summary, the Stock
// group (stock per medicine, batches, movements, stock counts) and Moves.
// Each tab's content sits in its white card.
export function DetailView({ w, store, tab, onTabChange, handlers, onConfirm, onBack }: DetailViewProps) {
  const i18n = useT<WhKey>();
  const { t, n, lang } = i18n;
  const items = store.stocks[w.id] ?? [];
  const counts = useMemo(() => countsOf(items), [items]);
  const batches = useMemo(() => batchRowsOf(items), [items]);
  const movements = useMemo(() => store.movements.filter((m) => m.warehouse === w.id), [store.movements, w.id]);
  const stockCounts = store.counts.filter((c) => c.warehouse === w.id);
  const moves = useMemo(() => movesOf(store.moves, w.id), [store.moves, w.id]);
  const waiting = moves.filter((m) => m.status === 'requested').length;
  const tabs = useMemo(
    () => tabsOf(t, { ...counts, counts: stockCounts.length, moves: moves.length, waiting }),
    [t, counts, stockCounts.length, moves.length, waiting],
  );
  const nameOf = (id: string) => store.byId(id)?.name ?? id;
  const back = {
    label: t('wh.back'),
    onClick: (e: MouseEvent) => {
      e.preventDefault();
      onBack();
    },
  };
  const num = (x: number) => number(x, lang);
  const phone = useBreakpointValue({ base: true, md: false }, { ssr: false }) ?? false;

  return (
    <AppShell.Page width="detail" back={{ onClick: onBack }}>
      <DetailPage.Root tabs={tabs} value={tab} onValueChange={({ value }) => onTabChange(value)}>
        <DetailPage.Header
          back={back}
          media={<WarehouseIcon kind={w.kind} />}
          title={w.name}
          status={w.main ? <MainBadge label={t('wh.main')} /> : undefined}
          subtitle={`${lineOf(t, w)} · ${t('wh.kindsCount', { n: num(counts.kinds) })}`}
          actions={headerActions(t, w, handlers)}
        />
        <DetailPage.Tabs>
          <SummaryPanel w={w} counts={counts} lastCount={stockCounts[0]} />
          <TablePanel
            value="stock"
            count={t('wh.stock.count', { n: num(counts.kinds) })}
            rows={items}
            columns={stockColumns(i18n)}
            rowKey={(r) => r.sku}
            search={byName}
            searchLabel={t('wh.stock.search')}
            label={t('wh.stock.label', { name: w.name })}
            empty={{ title: t('wh.stock.empty'), hint: t('wh.stock.emptyHint') }}
          />
          <TablePanel
            value="batches"
            count={t('wh.batch.count', { n: num(counts.batches), soon: num(counts.soon) })}
            rows={batches}
            columns={batchColumns(i18n)}
            rowKey={(r) => `${r.sku}-${r.no}`}
            search={textMatch((r) => [medicineOf(r.sku).name, r.sku, r.no])}
            searchLabel={t('wh.stock.search')}
            label={t('wh.batch.label', { name: w.name })}
            empty={{ title: t('wh.stock.empty'), hint: t('wh.stock.emptyHint') }}
            link={{ label: t('wh.openBatches'), href: stockHref('batches', { warehouse: w.id }), testId: 'open-batches' }}
          />
          <TablePanel
            value="movements"
            count={t('wh.mov.total', { n: num(movements.length) })}
            rows={movements}
            columns={movementColumns(i18n)}
            rowKey={(r) => r.id}
            search={byName}
            searchLabel={t('wh.stock.search')}
            label={t('wh.mov.label', { name: w.name })}
            empty={{ title: t('wh.stock.empty'), hint: t('wh.stock.emptyHint') }}
            link={{ label: t('wh.seeAll'), href: stockHref('movements', { warehouse: w.id }), testId: 'open-movements' }}
          />
          <TablePanel
            value="counts"
            count={t('wh.cnt.total', { n: num(stockCounts.length) })}
            rows={stockCounts}
            columns={countColumns(i18n)}
            rowKey={(r) => r.no}
            label={t('wh.cnt.label', { name: w.name })}
            empty={{ title: t('wh.cnt.empty'), hint: t('wh.cnt.emptyHint') }}
            link={{ label: t('wh.seeAll'), href: stockHref('counts'), testId: 'open-counts' }}
          />
          <TablePanel
            value="moves"
            count={t('wh.mv.total', { n: num(moves.length), pending: num(waiting) })}
            rows={moves}
            columns={moveColumns({ t, n, lang, here: w, nameOf, onConfirm, phone })}
            rowKey={(r) => r.no}
            label={t('wh.mv.label', { name: w.name })}
            empty={{ title: t('wh.mv.empty'), hint: t('wh.mv.emptyHint') }}
          />
        </DetailPage.Tabs>
      </DetailPage.Root>
    </AppShell.Page>
  );
}
