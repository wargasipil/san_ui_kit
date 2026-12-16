import { DataTable, EmptyState, QuickFilter, type SortState, useT } from '@wargasipil/san-ui-kit';
import { type ReactNode, useMemo } from 'react';
import { type CntColumn, countColumns } from '../countColumns';
import { type Count, type CountLine, type LineState, lineStates, type Progress, stateOf } from '../count';
import type { StkKey } from '../messages';

export interface CountTableProps {
  count: Count;
  progress: Progress;
  quick: LineState;
  onQuick(q: LineState): void;
  // scanned lines come first, the last scanned on top; touched lines (typed
  // in this visit) stay in the list when the chip no longer matches them.
  scanned: readonly string[];
  touched: ReadonlySet<string>;
  onCount(key: string, counted: number | null): void;
  page: number;
  onPage(page: number): void;
  sort: SortState<CntColumn> | null;
  onSort(sort: SortState<CntColumn> | null): void;
  footer: ReactNode;
}

// CountTable is the count sheet on desktop: the chips Not counted /
// Differences / Matching with their counts, then the open table with a
// number field per line; the footer bar closes the card.
export function CountTable(p: CountTableProps) {
  const { t, lang } = useT<StkKey>();
  const columns = useMemo(() => countColumns({ t, lang, onCount: p.onCount }), [t, lang, p.onCount]);
  const { lines } = p.count;
  const rows = useMemo<CountLine[]>(() => {
    const byKey = new Map(lines.map((l) => [l.key, l]));
    const pinned = new Set(p.scanned);
    const top = p.scanned.map((k) => byKey.get(k)).filter((l): l is CountLine => l !== undefined);
    const rest = lines.filter((l) => !pinned.has(l.key) && (stateOf(l) === p.quick || p.touched.has(l.key)));
    return [...top, ...rest];
  }, [lines, p.scanned, p.touched, p.quick]);

  return (
    <DataTable.Root<CountLine, CntColumn>
      rows={rows}
      columns={columns}
      rowKey={(l) => l.key}
      page={p.page}
      onPageChange={({ page }) => p.onPage(page)}
      sort={p.sort}
      onSortChange={({ sort }) => p.onSort(sort)}
      label={t('stk.cnt.linesLabel', { no: p.count.no })}
      size="sm"
      data-testid="count-table"
    >
      <QuickFilter
        label={t('stk.cnt.quick')}
        value={p.quick}
        onValueChange={({ value }) => p.onQuick(value as LineState)}
        items={lineStates.map((s) => ({
          value: s,
          label: t(`stk.cnt.q.${s}`),
          count: p.progress[s],
          tone: s === 'diff' && p.progress.diff > 0 ? 'action' : 'plain',
        }))}
      />
      <DataTable.Table
        empty={
          <EmptyState.Root size="sm">
            <EmptyState.Title>{t('stk.cnt.empty')}</EmptyState.Title>
            <EmptyState.Description>{t('stk.cnt.emptyHint')}</EmptyState.Description>
          </EmptyState.Root>
        }
      />
      <DataTable.Pagination />
      {p.footer}
    </DataTable.Root>
  );
}
