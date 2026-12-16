import {
  AppShell,
  DatePicker,
  type PeriodKind,
  periodLabel,
  periodLine,
  periodOf,
  previousPeriod,
  StatementHeader,
  statementTexts,
  notify,
  toDateValue,
  useStatementActions,
  useT,
  useTexts,
} from '@wargasipil/san-ui-kit';
import { useMemo, useState } from 'react';
import { ShopFrame } from '../../shared/ShopFrame';
import { isClosed, lastClosed, today } from './data';
import type { FinKey } from './messages';
import { columnOf } from './models';
import { isPage, type PageId, pageIds, pageInfo } from './pages';
import { ExampleBar, type Role, type View } from './parts/ExampleBar';
import { StatementCard } from './parts/StatementCard';

// The financial statements of a pharmacy (guidelines section 5, "Financial
// statements"): four pages under "Reports" in the sidebar, each a full-width
// statement with its header. The period is a day, week, month or year; the
// compare column is the previous period of the same kind; a closed period
// shows "Final", and only the owner can reopen it. On phones Download PDF and
// "..." sit in the top bar (useStatementActions + AppShell.PageActions
// phoneOnly). Every amount is made up.
export default function FinancialStatementsPage() {
  const { t, lang } = useT<FinKey>();
  const texts = useTexts(statementTexts);
  const [page, setPage] = useState<PageId>('profit');
  const [kind, setKind] = useState<PeriodKind>('year');
  const [day, setDay] = useState(toDateValue(lastClosed));
  const [compare, setCompare] = useState(true);
  // The role comes from the signed-in user in an app; here the bar above the page sets it.
  const [role, setRole] = useState<Role>('owner');
  const [view, setView] = useState<View>('screen');

  const info = pageInfo[page];
  const period = periodOf(kind, { year: day.year, month: day.month, day: day.day });
  const previous = previousPeriod(period);
  const final = isClosed(period);
  const model = useMemo(() => {
    const cols = [columnOf('now', periodLabel(period, lang, info.asOf), period)];
    if (compare) cols.push(columnOf('before', periodLabel(previous, lang, info.asOf), previous));
    return info.model(t, cols);
  }, [t, lang, info, period, previous, compare]);
  const actions = useStatementActions({
    final,
    onDownloadPdf: () => notify(t('fin.toast.pdf'), 'info'),
    onDownloadExcel: () => notify(t('fin.toast.excel'), 'info'),
    onClosePeriod: () => notify(t('fin.toast.close'), 'info'),
    onReopen: role === 'owner' ? () => void notify(t('fin.toast.reopen'), 'info') : undefined,
  });

  return (
    <ShopFrame page={page} pages={pageIds} onNavigate={(value) => isPage(value) && setPage(value)}>
      <AppShell.Page>
        <AppShell.PageActions phoneOnly main={actions.pdf} more={actions.more} />
        <ExampleBar role={role} onRole={setRole} view={view} onView={setView} />
        <StatementHeader
          title={t(info.title)}
          description={t(info.description)}
          kind={kind}
          onKindChange={(d) => setKind(d.kind)}
          period={
            <DatePicker
              value={day}
              max={toDateValue(today)}
              label={texts.text('chooseDay')}
              onValueChange={(d) => d.value && setDay(d.value)}
            />
          }
          periodText={periodLabel(period, lang)}
          compare={compare}
          onCompareChange={(d) => setCompare(d.compare)}
          compareLabel={texts.text('compareWith', { period: periodLabel(previous, lang, info.asOf) })}
          final={final}
          onDownloadPdf={actions.pdf?.onSelect}
          onDownloadExcel={() => notify(t('fin.toast.excel'), 'info')}
          onClosePeriod={() => notify(t('fin.toast.close'), 'info')}
          onReopen={role === 'owner' ? () => void notify(t('fin.toast.reopen'), 'info') : undefined}
          topBarActions
        />
        <StatementCard
          model={model}
          heading={t(info.heading)}
          period={periodLine(period, texts, info.asOf)}
          final={final}
          print={view === 'print'}
        />
      </AppShell.Page>
    </ShopFrame>
  );
}
