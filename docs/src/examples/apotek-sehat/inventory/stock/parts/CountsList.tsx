import { chakra } from '@chakra-ui/react';
import { AppShell, BusyButton, type Column, DataTable, PageHeader, StatusBadge, useT } from '@wargasipil/san-ui-kit';
import { ClipboardCheckIcon, PlayIcon } from 'lucide-react';
import { useMemo } from 'react';
import { type Count, progressOf } from '../count';
import { type StockCount, startWarehouses, type Warehouse } from '../data';
import { dateText, number } from '../format';
import type { StkKey } from '../messages';

interface Row {
  w: Warehouse;
  open?: Count;
  last?: StockCount;
}

type Col = 'name' | 'status' | 'progress' | 'last' | 'action';

export interface CountsListProps {
  open: readonly Count[];
  done: readonly StockCount[];
  // onOpen starts a count in a warehouse, or goes on with its open one.
  onOpen(warehouse: string): Promise<unknown>;
}

// CountsList is the Stock counts page when no count is open on screen: one
// row per warehouse with its open count (in progress or paused, how far it
// is) and its last finished one, and the fast button Continue or Start
// stock count.
export function CountsList({ open, done, onOpen }: CountsListProps) {
  const { t, lang } = useT<StkKey>();
  const rows = useMemo<Row[]>(
    () =>
      startWarehouses.map((w) => ({
        w,
        open: open.find((c) => c.warehouse === w.id),
        last: done.find((c) => c.warehouse === w.id),
      })),
    [open, done],
  );
  const columns: Column<Row, Col>[] = [
    { key: 'name', header: t('stk.col.warehouse'), value: (r) => r.w.name, card: 'title' },
    {
      key: 'status',
      header: t('stk.col.status'),
      value: (r) => r.open?.status ?? '',
      cell: (r) =>
        r.open ? (
          <StatusBadge
            size="sm"
            status={r.open.status === 'running' ? 'running' : 'warning'}
            label={r.open.status === 'running' ? t('stk.cnt.running') : t('stk.cnt.paused')}
          />
        ) : (
          <chakra.span color="ink.muted">{t('stk.cnt.none')}</chakra.span>
        ),
      card: 'badge',
    },
    {
      key: 'progress',
      header: t('stk.col.progress'),
      value: (r) => (r.open ? progressOf(r.open.lines).counted : -1),
      cell: (r) => {
        if (!r.open) return '—';
        const p = progressOf(r.open.lines);
        return t('stk.cnt.progress', { counted: number(p.counted, lang), total: number(p.total, lang) });
      },
    },
    {
      key: 'last',
      header: t('stk.col.last'),
      value: (r) => r.last?.no ?? '',
      cell: (r) =>
        r.last
          ? t('stk.cnt.lastText', { no: r.last.no, date: dateText(r.last.date, lang), n: number(r.last.differences, lang) })
          : t('stk.cnt.never'),
    },
    {
      key: 'action',
      header: '',
      sortable: false,
      cell: (r) => (
        <BusyButton
          size="sm"
          variant={r.open ? 'solid' : 'outline'}
          w={{ base: 'full', md: 'auto' }}
          onClick={() => onOpen(r.w.id)}
          data-testid={`count-open-${r.w.id}`}
        >
          {r.open ? <PlayIcon /> : <ClipboardCheckIcon />}
          {r.open ? t('stk.cnt.resume') : t('stk.cnt.start')}
        </BusyButton>
      ),
      card: 'action',
      width: '12rem',
    },
  ];

  return (
    <AppShell.Page>
      <PageHeader.Root>
        <PageHeader.Title>{t('stk.cnt.title')}</PageHeader.Title>
        <PageHeader.Description>{t('stk.cnt.description')}</PageHeader.Description>
      </PageHeader.Root>
      <DataTable.Root<Row, Col>
        rows={rows}
        columns={columns}
        rowKey={(r) => r.w.id}
        label={t('stk.cnt.label')}
        data-testid="count-list"
      >
        <DataTable.Table />
      </DataTable.Root>
    </AppShell.Page>
  );
}
