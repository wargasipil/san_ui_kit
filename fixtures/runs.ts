import type { Lang, Status } from '@wargasipil/san-ui-kit';
import type { StoryKey } from './storyMessages';
import type { StoryT } from './storyText';

// Deterministic sample rows for the stories (no Math.random, so screenshots
// and tests are stable). A run keeps the key of its task, so its name follows
// the story's language: runName(run, t).

export interface Run {
  id: string;
  task: StoryKey;
  batch: number;
  // long adds a long note to the name (to test wrapping).
  long?: boolean;
  status: Status;
  durationMs: number;
  cost: number;
  started: Date;
}

const tasks: StoryKey[] = [
  'story.runs.taskNightlyImport',
  'story.runs.taskPublishFeed',
  'story.runs.taskSyncOrders',
  'story.runs.taskResizeImages',
  'story.runs.taskCheckLinks',
  'story.runs.taskWeeklyReport',
  'story.runs.taskRebuildIndex',
  'story.runs.taskArchiveLogs',
  'story.runs.taskExchangeRates',
  'story.runs.taskBackup',
];
const cycle: Status[] = ['passed', 'passed', 'failed', 'running', 'passed', 'warning', 'pending', 'skipped', 'passed', 'info'];

export function makeRuns(count: number): Run[] {
  const base = Date.UTC(2026, 11, 1, 8, 0, 0);
  return Array.from({ length: count }, (_, i) => ({
    id: `run-${String(i + 1).padStart(4, '0')}`,
    task: tasks[i % tasks.length],
    batch: Math.floor(i / tasks.length) + 1,
    status: cycle[(i * 7) % cycle.length],
    durationMs: ((i * 7919) % 180000) + 350,
    cost: ((i * 104729) % 2500000) + 1000,
    started: new Date(base + i * 37 * 60000),
  }));
}

// runName is the run's name in the current language, e.g. "Nightly import #1".
export function runName(r: Run, t: StoryT): string {
  const name = `${t(r.task)} #${r.batch}`;
  return r.long ? `${name} ${t('story.runs.longNote')}` : name;
}

const formats: Record<Lang, Intl.NumberFormat> = {
  en: new Intl.NumberFormat('en-US', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }),
  id: new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }),
};

export function money(n: number, lang: Lang): string {
  return formats[lang].format(n);
}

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
