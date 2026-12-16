import { BarChart, useT } from '@wargasipil/san-ui-kit';
import type { DemoKey } from '../demoMessages';

// 14 days of revenue (bars) and profit (the solid line), with the y axis.
const revenue = [3.6, 4.1, 3.9, 4.4, 5.2, 4.6, 3.8, 3.9, 4.3, 3.8, 4.5, 5.0, 4.3, 4.81].map((m) => m * 1_000_000);

export default function BarChartLine() {
  const { t, lang } = useT<DemoKey>();
  const date = new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short' });
  const data = revenue.map((value, i) => ({
    label: date.format(new Date(2026, 11, 1 + i)),
    value,
    line: Math.round(value * 0.25),
  }));
  const million = lang === 'id' ? 'jt' : 'M';
  const short = (v: number) => `${new Intl.NumberFormat(lang, { maximumFractionDigits: 1 }).format(v / 1e6)} ${million}`;
  return (
    <BarChart
      label={t('demo.chart.fortnight')}
      data={data}
      highlight={13}
      axis
      format={short}
      height={200}
      legend={{ bar: t('demo.chart.revenue'), line: t('demo.chart.profit') }}
    />
  );
}
