// The timing of every loader in the kit (docs/guidelines.md, section 6,
// "Loading", rule 5): a loader appears only when loading takes longer than
// `delay`; once shown it stays at least `minShow`; after `slow` it adds the
// "still loading, slow connection?" line; after `timeout` loading stops and
// counts as failed.
//
// createLoadingTimer is the plain state machine (no React), so it can be
// tested with fake timers; useLoadingState is the hook the kit parts use.

export interface LoadingTiming {
  // delay before a loader shows, in ms (default 300).
  delay: number;
  // minShow is the least time a shown loader stays, in ms (default 400).
  minShow: number;
  // slow is when the slow-connection line appears, in ms from the start (default 10 s).
  slow: number;
  // timeout is when loading stops and counts as failed, in ms from the start (default 30 s).
  timeout: number;
}

export const loadingTiming: LoadingTiming = { delay: 300, minShow: 400, slow: 10_000, timeout: 30_000 };

// LoadingView is what a part shows: the loader (`show`), the slow line under
// it (`slow`), or nothing because loading took too long (`timedOut`).
export interface LoadingView {
  show: boolean;
  slow: boolean;
  timedOut: boolean;
}

export const idleLoadingView: LoadingView = Object.freeze({ show: false, slow: false, timedOut: false });

export interface LoadingTimer {
  // set tells the timer whether loading is going on now.
  set(loading: boolean): void;
  view(): LoadingView;
  // dispose clears every pending timer and forgets the state (no change is reported).
  dispose(): void;
}

type Handle = ReturnType<typeof setTimeout>;

// createLoadingTimer reports each change of the view to onChange.
export function createLoadingTimer(
  onChange: (view: LoadingView) => void,
  timing: LoadingTiming = loadingTiming,
): LoadingTimer {
  let loading = false;
  let shownAt = 0;
  let view = idleLoadingView;
  const handles = new Set<Handle>();

  const emit = (next: LoadingView) => {
    if (next.show === view.show && next.slow === view.slow && next.timedOut === view.timedOut) return;
    view = next;
    onChange(view);
  };
  const later = (ms: number, fn: () => void) => {
    const h = setTimeout(() => {
      handles.delete(h);
      fn();
    }, Math.max(0, ms));
    handles.add(h);
  };
  const clear = () => {
    for (const h of handles) clearTimeout(h);
    handles.clear();
  };

  // start runs when loading begins, or begins again while a loader is still
  // held on screen (then it stays and only the slow and timeout clocks restart).
  const start = () => {
    if (!view.show) {
      later(timing.delay, () => {
        shownAt = Date.now();
        emit({ show: true, slow: false, timedOut: false });
      });
    }
    later(timing.slow, () => emit({ show: true, slow: true, timedOut: false }));
    later(timing.timeout, () => emit({ show: false, slow: false, timedOut: true }));
  };

  const stop = () => {
    if (!view.show) {
      emit(idleLoadingView);
      return;
    }
    const left = shownAt + timing.minShow - Date.now();
    if (left <= 0) emit(idleLoadingView);
    else later(left, () => emit(idleLoadingView));
  };

  return {
    set(next) {
      if (next === loading) return;
      loading = next;
      clear();
      if (loading) start();
      else stop();
    },
    view: () => view,
    dispose() {
      clear();
      loading = false;
      view = idleLoadingView;
    },
  };
}
