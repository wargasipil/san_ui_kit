import { BarChart, useT } from '@wargasipil/san-ui-kit';
import { dayPoints, hourPoints } from '../dashboard';
import { cashierMonth, cashierWeek, hours, type Period } from '../data';
import { shortMoney } from '../format';
import type { SdKey } from '../messages';
import type { ChartProps } from './WeekChart';

export interface ShiftChartProps extends ChartProps {
  period: Period;
}

// ShiftChart is the cashier's own sales: per hour of today's shift (the
// current hour solid, the same hour last week dashed), per day for the
// longer periods.
export function ShiftChart({ phone, day, period }: ShiftChartProps) {
  const words = useT<SdKey>();
  const { t, lang } = words;
  const today = period === 'today';
  const data = today ? hourPoints(hours) : dayPoints(period === 'week' ? cashierWeek : cashierMonth, lang);
  return (
    <BarChart
      label={t(today ? 'sd.my.hourly' : 'sd.my.daily')}
      data={data}
      highlight={data.length - 1}
      format={(v) => shortMoney(words, v)}
      legend={today && !phone ? { bar: t('sd.chart.today'), compare: t('sd.chart.sameDay', { day }) } : undefined}
      height={phone ? 110 : 150}
      data-testid="shift-chart"
    />
  );
}
