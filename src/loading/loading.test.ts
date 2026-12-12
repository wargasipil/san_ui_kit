import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createBusyGuard } from './busy';
import { LoadTimeoutError, withTimeout } from './timeout';
import { createLoadingTimer, type LoadingView } from './timing';

// The loading rules of docs/guidelines.md, section 6 "Loading": rule 5's
// timing (with fake timers) and rule 3's once-at-a-time busy actions.

describe('createLoadingTimer', () => {
  let views: LoadingView[];
  let timer: ReturnType<typeof createLoadingTimer>;
  beforeEach(() => {
    vi.useFakeTimers();
    views = [];
    timer = createLoadingTimer((v) => views.push(v));
  });
  afterEach(() => {
    timer.dispose();
    vi.useRealTimers();
  });

  it('shows nothing for a load under 300 ms', () => {
    timer.set(true);
    vi.advanceTimersByTime(299);
    timer.set(false);
    vi.advanceTimersByTime(5000);
    expect(views).toEqual([]);
    expect(timer.view().show).toBe(false);
  });

  it('shows the loader after 300 ms', () => {
    timer.set(true);
    vi.advanceTimersByTime(299);
    expect(timer.view().show).toBe(false);
    vi.advanceTimersByTime(1);
    expect(timer.view()).toEqual({ show: true, slow: false, timedOut: false });
  });

  it('keeps a shown loader at least 400 ms', () => {
    timer.set(true);
    vi.advanceTimersByTime(300);
    vi.advanceTimersByTime(50);
    timer.set(false);
    expect(timer.view().show).toBe(true);
    vi.advanceTimersByTime(349);
    expect(timer.view().show).toBe(true);
    vi.advanceTimersByTime(1);
    expect(timer.view().show).toBe(false);
  });

  it('hides at once when the loader was shown long enough', () => {
    timer.set(true);
    vi.advanceTimersByTime(1000);
    timer.set(false);
    expect(timer.view().show).toBe(false);
  });

  it('adds the slow line after 10 s', () => {
    timer.set(true);
    vi.advanceTimersByTime(9999);
    expect(timer.view().slow).toBe(false);
    vi.advanceTimersByTime(1);
    expect(timer.view()).toEqual({ show: true, slow: true, timedOut: false });
  });

  it('stops after 30 s and counts as timed out until loading ends', () => {
    timer.set(true);
    vi.advanceTimersByTime(30_000);
    expect(timer.view()).toEqual({ show: false, slow: false, timedOut: true });
    timer.set(false);
    expect(timer.view()).toEqual({ show: false, slow: false, timedOut: false });
  });

  it('a new load during the 400 ms hold keeps the loader without a gap', () => {
    timer.set(true);
    vi.advanceTimersByTime(320);
    timer.set(false);
    vi.advanceTimersByTime(100);
    timer.set(true);
    vi.advanceTimersByTime(1000);
    expect(views.map((v) => v.show)).toEqual([true]);
    timer.set(false);
    expect(timer.view().show).toBe(false);
  });

  it('a new load restarts the slow clock', () => {
    timer.set(true);
    vi.advanceTimersByTime(9000);
    timer.set(false);
    timer.set(true);
    vi.advanceTimersByTime(9000);
    expect(timer.view().slow).toBe(false);
  });

  it('takes its own timing', () => {
    const own = createLoadingTimer(() => {}, { delay: 0, minShow: 0, slow: 50, timeout: 100 });
    own.set(true);
    vi.advanceTimersByTime(0);
    expect(own.view().show).toBe(true);
    vi.advanceTimersByTime(50);
    expect(own.view().slow).toBe(true);
    own.dispose();
  });

  it('dispose clears the pending timers without reporting', () => {
    timer.set(true);
    timer.dispose();
    vi.advanceTimersByTime(60_000);
    expect(views).toEqual([]);
  });
});

describe('createBusyGuard', () => {
  it('a double click runs the action once', async () => {
    const guard = createBusyGuard();
    let resolve = () => {};
    const action = vi.fn(() => new Promise<void>((r) => (resolve = r)));
    const first = guard.run(action);
    const second = guard.run(action);
    expect(guard.busy).toBe(true);
    await expect(second).resolves.toEqual({ status: 'skipped' });
    resolve();
    await expect(first).resolves.toEqual({ status: 'done' });
    expect(action).toHaveBeenCalledOnce();
    expect(guard.busy).toBe(false);
  });

  it('is busy while the action runs and free again after a rejection', async () => {
    const changes: boolean[] = [];
    const guard = createBusyGuard((b) => changes.push(b));
    const error = new Error('HTTP 503');
    await expect(guard.run(() => Promise.reject(error))).resolves.toEqual({ status: 'failed', error });
    expect(changes).toEqual([true, false]);
    expect(guard.busy).toBe(false);
    await expect(guard.run(() => undefined)).resolves.toEqual({ status: 'done' });
  });

  it('counts a thrown error as failed', async () => {
    const guard = createBusyGuard();
    const result = await guard.run(() => {
      throw new Error('boom');
    });
    expect(result.status).toBe('failed');
  });

  it('passes the arguments', async () => {
    const guard = createBusyGuard();
    const action = vi.fn((_a: number, _b: string) => undefined);
    await guard.run(action, 1, 'x');
    expect(action).toHaveBeenCalledWith(1, 'x');
  });
});

describe('withTimeout', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('passes the value of a load that answers in time', async () => {
    const p = withTimeout(() => Promise.resolve(42), 1000);
    await expect(p).resolves.toBe(42);
  });

  it('rejects with LoadTimeoutError after 30 s and aborts the signal', async () => {
    let signal: AbortSignal | undefined;
    const p = withTimeout((s) => {
      signal = s;
      return new Promise<never>(() => {});
    });
    const caught = p.catch((e: unknown) => e);
    vi.advanceTimersByTime(30_000);
    const error = await caught;
    expect(error).toBeInstanceOf(LoadTimeoutError);
    expect((error as LoadTimeoutError).code).toBe('TIMEOUT');
    expect(signal?.aborted).toBe(true);
  });

  it('passes the load error through', async () => {
    const error = new Error('offline');
    await expect(withTimeout(() => Promise.reject(error), 1000)).rejects.toBe(error);
  });
});
