import {
  type Column,
  formatHm,
  formatShortDate,
  fromLocalDate,
  type I18n,
  type Lang,
  StatusBadge,
} from '@wargasipil/san-ui-kit';
import { duration, type Run } from './data';
import type { RunsKey } from './messages';

export type RunColumn = 'run' | 'workflow' | 'status' | 'started' | 'duration';

// startedText shows when a run started in the user's time zone: "13 Des 2026 · 08:15".
export function startedText(at: Date, lang: Lang): string {
  const { date, time } = fromLocalDate(at);
  return `${formatShortDate(date, lang)} · ${formatHm(time)}`;
}

// columnsOf gives the table's columns in the current language. Every column
// sorts (guidelines section 6); `card` says how it shows on a phone's card.
export function columnsOf({ t, lang }: Pick<I18n<RunsKey>, 't' | 'lang'>): Column<Run, RunColumn>[] {
  return [
    { key: 'run', header: t('runs.colRun'), value: (r) => r.no, cell: (r) => `#${r.no}`, card: 'meta', width: '6rem' },
    { key: 'workflow', header: t('runs.colWorkflow'), value: (r) => t(r.workflow), card: 'title' },
    {
      key: 'status',
      header: t('runs.colStatus'),
      value: (r) => r.status,
      cell: (r) => <StatusBadge status={r.status} size="sm" />,
      card: 'badge',
    },
    {
      key: 'started',
      header: t('runs.colStarted'),
      value: (r) => r.started.getTime(),
      cell: (r) => startedText(r.started, lang),
      descFirst: true,
    },
    {
      key: 'duration',
      header: t('runs.colDuration'),
      value: (r) => r.durationMs,
      // a run still going has no length yet
      cell: (r) => (r.status === 'running' ? '—' : duration(r.durationMs)),
      numeric: true,
    },
  ];
}
