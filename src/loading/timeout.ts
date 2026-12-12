import { loadingTiming } from './timing';

// withTimeout ends a load that takes too long (guidelines section 6,
// "Loading", rule 5: after 30 s loading stops and counts as failed). Give it
// the load as a function of an AbortSignal, so the request itself is
// cancelled too:
//
//   const runs = await withTimeout((signal) => fetch('/api/runs', { signal }).then((r) => r.json()));
//
// It rejects with a LoadTimeoutError (code TIMEOUT), which notify.loadError
// shows with its code.

export class LoadTimeoutError extends Error {
  readonly code = 'TIMEOUT';
  readonly ms: number;
  constructor(ms: number) {
    super(`No answer after ${Math.round(ms / 1000)} s`);
    this.name = 'LoadTimeoutError';
    this.ms = ms;
  }
}

export function withTimeout<T>(
  load: (signal: AbortSignal) => Promise<T>,
  ms: number = loadingTiming.timeout,
): Promise<T> {
  const controller = new AbortController();
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      const error = new LoadTimeoutError(ms);
      controller.abort(error);
      reject(error);
    }, ms);
    load(controller.signal).then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}
