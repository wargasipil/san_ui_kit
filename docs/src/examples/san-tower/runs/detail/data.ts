import type { Status } from '@wargasipil/san-ui-kit';
import type { RunKey } from './messages';

// One run as the server sends it. An app fetches it by the id in the URL.

export interface Step {
  name: RunKey;
  status: Status;
  took: string;
}

export interface RunDetail {
  no: number;
  status: Status;
  started: Date;
  duration: string;
  retries: number;
  posts: number;
  workflow: string;
  remote: string;
  account: string;
  steps: Step[];
  log: string;
}

export const run: RunDetail = {
  no: 1198,
  status: 'passed',
  started: new Date(Date.now() - 95 * 60_000),
  duration: '1 m 12 s',
  retries: 1,
  posts: 1,
  workflow: 'threads-daily',
  remote: 'Base',
  account: '@my_brand',
  steps: [
    { name: 'run.step.load', status: 'passed', took: '0.4 s' },
    { name: 'run.step.caption', status: 'passed', took: '6.1 s' },
    { name: 'run.step.upload', status: 'warning', took: '48.0 s' },
    { name: 'run.step.post', status: 'passed', took: '15.2 s' },
    { name: 'run.step.report', status: 'passed', took: '1.9 s' },
  ],
  log: [
    '20:00:02  plan       loaded plans/2026-12-07.md (1 post)',
    '20:00:08  caption    ok, 212 characters',
    '20:00:31  upload     timeout on the first try, retrying',
    '20:00:56  upload     done (video 720x1280, 14.2 MB)',
    '20:01:11  post       published threads.net/@my_brand/post/DSx81k',
    '20:01:13  report     sent to Telegram',
  ].join('\n'),
};

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

// deleteRun stands for the app's delete request.
export async function deleteRun(_no: number): Promise<void> {
  await wait(700);
}
