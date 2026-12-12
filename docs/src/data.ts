import { type Status, useT } from '@wargasipil/san-ui-kit';
import { useCallback } from 'react';
import type { DemoKey } from './demoMessages';

// Sample rows for the examples. Deterministic (no Math.random), so the
// pages and their screenshots look the same on every load.

export interface Run {
  id: string;
  // name is the key of the run's name in demoMessages; useRunName shows it.
  name: DemoKey;
  no: number;
  status: Status;
  durationMs: number;
  cost: number;
  started: Date;
}

const names: DemoKey[] = [
  'demo.run.nightlyImport',
  'demo.run.publishFeed',
  'demo.run.syncOrders',
  'demo.run.resizeImages',
  'demo.run.checkLinks',
  'demo.run.weeklyReport',
  'demo.run.rebuildIndex',
  'demo.run.archiveLogs',
  'demo.run.exchangeRates',
  'demo.run.backup',
];
const cycle: Status[] = ['passed', 'passed', 'failed', 'running', 'passed', 'warning', 'pending', 'skipped', 'passed', 'info'];

export function makeRuns(count: number): Run[] {
  const base = Date.UTC(2026, 11, 1, 8, 0, 0);
  return Array.from({ length: count }, (_, i) => ({
    id: `run-${String(i + 1).padStart(4, '0')}`,
    name: names[i % names.length],
    no: Math.floor(i / names.length) + 1,
    status: cycle[(i * 7) % cycle.length],
    durationMs: ((i * 7919) % 180000) + 350,
    cost: ((i * 104729) % 2500000) + 1000,
    started: new Date(base + i * 37 * 60000),
  }));
}

// useRunName gives a run's name in the current language ("Nightly import #2").
export function useRunName() {
  const { t } = useT<DemoKey>();
  return useCallback((r: Run) => `${t(r.name)} #${r.no}`, [t]);
}

export const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });

export function duration(ms: number): string {
  if (ms < 1000) return `${ms} ms`;
  const s = ms / 1000;
  return s < 60 ? `${s.toFixed(1)} s` : `${Math.floor(s / 60)} m ${Math.round(s % 60)} s`;
}

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
