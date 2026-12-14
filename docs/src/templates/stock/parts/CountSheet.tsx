import { Box, HStack, useBreakpointValue } from '@chakra-ui/react';
import { AppShell, PageHeader, type SortState, StatusBadge, useT } from '@wargasipil/san-ui-kit';
import { CheckIcon } from 'lucide-react';
import { type MouseEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { type Count, type CountLine, type LineState, progressOf } from '../count';
import type { CntColumn } from '../countColumns';
import { dateText, warehouseName } from '../format';
import type { StkKey } from '../messages';
import { CountFooter } from './CountFooter';
import { inputId } from './CountInput';
import { CountProgress } from './CountProgress';
import { CountTable } from './CountTable';
import { PhoneCount } from './PhoneCount';
import { ScanBox } from './ScanBox';

export interface CountSheetProps {
  count: Count;
  onCount(key: string, counted: number | null): void;
  onPause(): Promise<unknown>;
  onFinish(): void;
  onBack(): void;
}

// CountSheet is one warehouse's stock count: back to the counts, the title
// with its state, who started it and when, the progress, the big scan box,
// then on desktop the lines in a table (each with its number field) and on
// phones the scanned item open big with the ones just counted below. The
// numbers save as they are typed; Pause leaves the count to go on later,
// Finish stock count shows the summary first. On phones the top bar says
// "Stock count <warehouse>" and Pause / Finish sit in the shell's bottom
// action bar.
export function CountSheet({ count, onCount, onPause, onFinish, onBack }: CountSheetProps) {
  const { t, lang } = useT<StkKey>();
  const phone = useBreakpointValue({ base: true, md: false }, { ssr: false }) ?? false;
  const progress = useMemo(() => progressOf(count.lines), [count.lines]);
  const [quick, setQuick] = useState<LineState>('todo');
  const [scanned, setScanned] = useState<string[]>([]);
  const [touched, setTouched] = useState<ReadonlySet<string>>(() => new Set());
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<SortState<CntColumn> | null>(null);
  const [focus, setFocus] = useState<{ key: string; n: number } | null>(null);
  const byKey = useMemo(() => new Map(count.lines.map((l) => [l.key, l])), [count.lines]);

  const write = useCallback(
    (key: string, counted: number | null) => {
      setTouched((s) => (s.has(key) ? s : new Set(s).add(key)));
      onCount(key, counted);
    },
    [onCount],
  );

  // found: the scanned line goes on top of the list (the first page, the
  // list's own order) and its number field gets the focus.
  const found = (l: CountLine) => {
    setScanned((s) => [l.key, ...s.filter((k) => k !== l.key)]);
    setPage(1);
    setSort(null);
    setFocus((f) => ({ key: l.key, n: (f?.n ?? 0) + 1 }));
  };

  useEffect(() => {
    if (!focus) return;
    const line = byKey.get(focus.key);
    const id = line ? inputId(line) : '';
    const timer = setTimeout(() => document.getElementById(id)?.focus(), 0);
    return () => clearTimeout(timer);
    // Only a new scan moves the focus, not typing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus]);

  const back = {
    onClick: (e: MouseEvent) => {
      e.preventDefault();
      onBack();
    },
  };
  const current = scanned.length > 0 ? byKey.get(scanned[0]) : undefined;
  const recent = scanned
    .slice(1)
    .map((k) => byKey.get(k))
    .filter((l): l is CountLine => l !== undefined && l.counted !== null)
    .slice(0, 6);
  const footer = <CountFooter onPause={onPause} onFinish={onFinish} />;
  const name = warehouseName(count.warehouse);
  const title = t('stk.cnt.sheetTitle', { name });

  return (
    <AppShell.Page back={{ onClick: onBack }} title={title} data-testid="count-sheet">
      <PageHeader.Root>
        <PageHeader.Back {...back}>{t('stk.cnt.back')}</PageHeader.Back>
        <PageHeader.Title>
          <HStack as="span" gap="3" wrap="wrap">
            <span>{title}</span>
            <StatusBadge status="running" size="sm" label={t('stk.cnt.running')} />
          </HStack>
        </PageHeader.Title>
        <PageHeader.Description>
          {t('stk.cnt.startedBy', { date: dateText(count.date, lang), time: count.time, by: count.by, shelves: count.shelves })}
        </PageHeader.Description>
      </PageHeader.Root>
      {/* Phones: Pause and Finish in the shell's bottom action bar. */}
      <AppShell.PageActions
        phoneOnly
        main={{ value: 'finish', label: t('stk.cnt.finishShort'), icon: <CheckIcon />, onSelect: onFinish }}
        others={[{ value: 'pause', label: t('stk.cnt.pause'), onSelect: () => void onPause() }]}
      />
      <Box bg={phone ? undefined : 'bg'} rounded="xl" borderWidth={phone ? undefined : '1px'} p={phone ? '0' : '4'} mb="4">
        <CountProgress p={progress} />
        <ScanBox lines={count.lines} onFound={found} />
      </Box>
      {phone ? (
        <PhoneCount current={current} recent={recent} onCount={write} />
      ) : (
        <CountTable
          count={count}
          progress={progress}
          quick={quick}
          onQuick={(q) => {
            setQuick(q);
            setPage(1);
          }}
          scanned={scanned}
          touched={touched}
          onCount={write}
          page={page}
          onPage={setPage}
          sort={sort}
          onSort={setSort}
          footer={footer}
        />
      )}
    </AppShell.Page>
  );
}
