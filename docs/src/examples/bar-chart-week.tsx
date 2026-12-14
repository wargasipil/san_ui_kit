import { BarChart, useT } from '@wargasipil/san-ui-kit';
import type { DemoKey } from '../demoMessages';

// This week's revenue per day with last week dashed; today (the last bar) is solid.
const thisWeek = [3_900_000, 4_300_000, 3_800_000, 4_500_000, 5_000_000, 4_300_000, 4_812_000];
const lastWeek = [3_600_000, 3_800_000, 3_900_000, 4_000_000, 4_200_000, 4_100_000, 4_296_000];

export default function BarChartWeek() {
  const { t, lang } = useT<DemoKey>();
  const day = new Intl.DateTimeFormat(lang, { weekday: 'short' });
  // 8 Dec 2026 is a Tuesday; the week ends on Monday 14 Dec (today).
  const data = thisWeek.map((value, i) => ({
    label: day.format(new Date(2026, 11, 8 + i)),
    value,
    compare: lastWeek[i],
  }));
  const million = lang === 'id' ? 'jt' : 'M';
  const short = (v: number) => `Rp ${new Intl.NumberFormat(lang, { maximumFractionDigits: 1 }).format(v / 1e6)} ${million}`;
  return (
    <BarChart
      label={t('demo.chart.week')}
      data={data}
      highlight={6}
      format={short}
      legend={{ bar: t('demo.chart.thisWeek'), compare: t('demo.chart.lastWeek') }}
    />
  );
}
