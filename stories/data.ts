import type { Status } from '../src';

// Deterministic sample rows for the stories (no Math.random, so screenshots
// and tests are stable).

export interface Run {
  id: string;
  name: string;
  status: Status;
  durationMs: number;
  cost: number;
  started: Date;
}

const names = [
  'Nightly import',
  'Publish product feed',
  'Sync orders',
  'Resize images',
  'Check broken links',
  'Send weekly report',
  'Rebuild search index',
  'Archive old logs',
  'Refresh exchange rates',
  'Backup database',
];
const cycle: Status[] = ['passed', 'passed', 'failed', 'running', 'passed', 'warning', 'pending', 'skipped', 'passed', 'info'];

export function makeRuns(count: number): Run[] {
  const base = Date.UTC(2026, 11, 1, 8, 0, 0);
  return Array.from({ length: count }, (_, i) => ({
    id: `run-${String(i + 1).padStart(4, '0')}`,
    name: `${names[i % names.length]} #${Math.floor(i / names.length) + 1}`,
    status: cycle[(i * 7) % cycle.length],
    durationMs: ((i * 7919) % 180000) + 350,
    cost: ((i * 104729) % 2500000) + 1000,
    started: new Date(base + i * 37 * 60000),
  }));
}

export const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });

export function duration(ms: number): string {
  if (ms < 1000) return `${ms} ms`;
  const s = ms / 1000;
  return s < 60 ? `${s.toFixed(1)} s` : `${Math.floor(s / 60)} m ${Math.round(s % 60)} s`;
}

export const sampleCode = `import { SanProvider, AppShell, notify } from '@wargasipil/san-ui-kit';

export function App() {
  return (
    <SanProvider>
      <AppShell appName="My tool" nav={[{ id: 'home', label: 'Home' }]} activeId="home">
        <button onClick={() => notify('Saved', 'success')}>Save</button>
      </AppShell>
    </SanProvider>
  );
}`;
