import { useBreakpointValue } from '@chakra-ui/react';
import { AppShell, notify, PageHeader, useT } from '@wargasipil/san-ui-kit';
import { ShopFrame } from '../../shared/ShopFrame';
import { type ChartProps, dailyPoints, productPoints, userPoints } from './chartData';
import { csvName, csvText, downloadCsv } from './csv';
import { number } from './format';
import type { AnaKey } from './messages';
import { DesktopView } from './parts/DesktopView';
import { PhoneView } from './parts/PhoneView';
import { shortRange } from './period';
import { csvOf, tablesOf } from './tables';
import { useAnalytics } from './useAnalytics';
import { fileParts, toggled } from './view';

// The Analytics page: how the shop sold in a period, for looking (the
// formal reports stay under Reports). Three views as tabs: Daily (four
// tiles against the period before, then sold as bars and profit as a line
// per day / week / month, or the same numbers as a table), Products and
// Users (sortable tables in one white card; a row opens that medicine's or
// that person's page). One toolbar: the period (quick choices or a range
// of one's own), Day / Week / Month, Chart / Table, and "..." with Columns
// and Export CSV (a real file). The link may name the view (?view=products);
// an app has a route per view. The clock is fixed at Monday 14 December
// 2026, 15:40 so the numbers stay put; an app reads the real time.
export default function AnalyticsPage() {
  const i18n = useT<AnaKey>();
  const { t, lang } = i18n;
  const phone = useBreakpointValue({ base: true, md: false }, { ssr: false }) ?? false;
  const s = useAnalytics();
  const tables = tablesOf(s, i18n, phone);
  const spec = tables[s.view];

  const chart: ChartProps = {
    title: t(s.view === 'daily' ? `ana.chart.${s.grain}` : `ana.chart.${s.view}`),
    range: shortRange(s.period, lang),
    data:
      s.view === 'daily'
        ? dailyPoints(s.days, s.grain, lang)
        : s.view === 'products'
          ? productPoints(s.products)
          : userPoints(s.users),
  };

  const exportCsv = () => {
    const { header, rows } = csvOf(tables, s.view, s.hidden);
    const name = csvName(fileParts(t('ana.file'), t(`ana.view.${s.view}`), s.period));
    downloadCsv(name, csvText(header, rows));
    notify(t('ana.exported', { n: number(rows.length, lang) }), 'success', name);
  };

  return (
    <ShopFrame page="analytics" pages={['analytics']}>
      <AppShell.Page>
        <PageHeader.Root>
          <PageHeader.Title>{t('ana.title')}</PageHeader.Title>
          {!phone && <PageHeader.Description>{t('ana.description')}</PageHeader.Description>}
        </PageHeader.Root>
        {phone ? (
          <PhoneView s={s} tables={tables} chart={chart} onExport={exportCsv} />
        ) : (
          <DesktopView
            s={s}
            tables={tables}
            chart={chart}
            more={{
              columns: spec.columns.slice(1).map((c) => ({ key: c.key, header: c.header })),
              hidden: s.hidden,
              onToggle: (key) => s.setHidden(toggled(s.hidden, key)),
              onExport: exportCsv,
            }}
          />
        )}
      </AppShell.Page>
    </ShopFrame>
  );
}
