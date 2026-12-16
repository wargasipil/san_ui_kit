import { BarChart, useT } from '@wargasipil/san-ui-kit';
import { weekPoints } from '../dashboard';
import { week } from '../data';
import { shortMoney } from '../format';
import type { SdKey } from '../messages';

export interface ChartProps {
  phone: boolean;
  // day is today's weekday name ("Senin"), for the legend of the hours.
  day: string;
}

// WeekChart is the owner's revenue of the last 7 days: this week's bars
// (today solid) and last week's as a dashed line.
export function WeekChart({ phone }: ChartProps) {
  const words = useT<SdKey>();
  const { t, lang } = words;
  const data = weekPoints(week, lang);
  return (
    <BarChart
      label={t('sd.chart.week')}
      data={data}
      highlight={data.length - 1}
      format={(v) => shortMoney(words, v)}
      legend={phone ? undefined : { bar: t('sd.chart.thisWeek'), compare: t('sd.chart.lastWeek') }}
      height={phone ? 110 : 150}
      data-testid="week-chart"
    />
  );
}

