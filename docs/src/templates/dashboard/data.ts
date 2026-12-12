import type { Status } from '@wargasipil/san-ui-kit';
import type { DashKey } from './messages';

// What the dashboard shows, as the server would send it.

// series: one per workflow, each drawn in the next chart colour (chart.1, chart.2, ...).
export const series: DashKey[] = ['dash.wf.threads', 'dash.wf.x', 'dash.wf.vidara', 'dash.wf.shopee'];

export interface Day {
  // date is the day's start; counts has one number per series.
  date: Date;
  counts: number[];
}

// lastDays makes 14 days of counts, the same on every load.
export function lastDays(n = 14): Day[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Array.from({ length: n }, (_, i) => {
    const date = new Date(today.getTime() - (n - 1 - i) * 864e5);
    return { date, counts: [1 + (i % 2), 1, 4 + ((i * 3) % 5), 2 + ((i * 5) % 3)] };
  });
}

export interface Activity {
  id: string;
  text: DashKey;
  status: Status;
  minutesAgo: number;
}

export const activity: Activity[] = [
  { id: 'a1', text: 'dash.act.posted', status: 'passed', minutesAgo: 4 },
  { id: 'a2', text: 'dash.act.crawlFailed', status: 'failed', minutesAgo: 18 },
  { id: 'a3', text: 'dash.act.synced', status: 'passed', minutesAgo: 52 },
  { id: 'a4', text: 'dash.act.remote', status: 'info', minutesAgo: 75 },
  { id: 'a5', text: 'dash.act.scheduled', status: 'pending', minutesAgo: 130 },
];
