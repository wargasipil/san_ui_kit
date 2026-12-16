import type { Status } from '@wargasipil/san-ui-kit';
import type { RunsKey } from './messages';

// The runs as the server sends them. In this example a fake server makes
// them up the same way on every load; an app fetches them instead.

export interface Run {
  id: string;
  no: number;
  // workflow is the key of the workflow's name in the page's texts.
  workflow: RunsKey;
  status: Status;
  started: Date;
  durationMs: number;
}

const workflows: RunsKey[] = [
  'runs.wf.postThreads',
  'runs.wf.crawlVidara',
  'runs.wf.postX',
  'runs.wf.uploadVideo',
  'runs.wf.syncProducts',
  'runs.wf.checkRemotes',
];
const statuses: Status[] = ['passed', 'passed', 'failed', 'passed', 'passed', 'warning', 'passed', 'skipped'];

export function sampleRuns(count = 86): Run[] {
  const now = Date.now();
  return Array.from({ length: count }, (_, i) => ({
    id: `run-${1200 - i}`,
    no: 1200 - i,
    workflow: workflows[(i * 5) % workflows.length],
    // the two newest are still running; older ones are done
    status: i < 2 ? 'running' : statuses[(i * 7) % statuses.length],
    started: new Date(now - (i * 47 + 3) * 60_000),
    durationMs: ((i * 7919) % 170_000) + 800,
  }));
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

// fetchRuns stands for the app's request to its server.
export async function fetchRuns(): Promise<Run[]> {
  await wait(700);
  return sampleRuns();
}

// deleteRuns stands for one request that deletes many runs.
export async function deleteRuns(_ids: string[]): Promise<void> {
  await wait(600);
}

// duration shows a run's length: "850 ms", "12.4 s", "2 m 05 s".
export function duration(ms: number): string {
  if (ms < 1000) return `${ms} ms`;
  if (ms < 60_000) return `${(ms / 1000).toFixed(1)} s`;
  const s = Math.round(ms / 1000);
  return `${Math.floor(s / 60)} m ${String(s % 60).padStart(2, '0')} s`;
}
