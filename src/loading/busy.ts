// Busy actions (docs/guidelines.md, section 6, "Loading", rule 3): while a
// submit or confirm runs, its button is disabled and shows a spinner, and the
// form around it is locked, so nothing is sent twice. createBusyGuard is the
// plain logic (tested without a browser); useBusyAction is its hook.

// BusyResult says how a run ended: `done`, `failed` (the action threw or
// rejected) or `skipped` (another run was still going, so this one never started).
export type BusyResult = { status: 'done' } | { status: 'failed'; error: unknown } | { status: 'skipped' };

export interface BusyGuard {
  readonly busy: boolean;
  // run starts the action unless one is still running; the busy flag is set
  // before the action is even called, so a double click starts it once.
  run<A extends unknown[]>(action: (...args: A) => unknown, ...args: A): Promise<BusyResult>;
}

export function createBusyGuard(onChange: (busy: boolean) => void = () => {}): BusyGuard {
  let busy = false;
  return {
    get busy() {
      return busy;
    },
    async run(action, ...args) {
      if (busy) return { status: 'skipped' };
      busy = true;
      onChange(true);
      try {
        await action(...args);
        return { status: 'done' };
      } catch (error) {
        return { status: 'failed', error };
      } finally {
        busy = false;
        onChange(false);
      }
    },
  };
}
