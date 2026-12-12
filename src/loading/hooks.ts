import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { type BusyGuard, type BusyResult, createBusyGuard } from './busy';
import { createLoadingTimer, type LoadingTiming, type LoadingView, loadingTiming } from './timing';

// The React side of the loading rules: useLoadingState for every part with a
// `loading` prop, useBusyAction for buttons that run a request, and the busy
// state of the form around a field (SanForm provides it).

// LoadingTimingContext changes the timing for everything inside it (a demo of
// the slow line, tests). Apps normally leave the defaults.
export const LoadingTimingContext = createContext<Partial<LoadingTiming>>({});

// useLoadingState turns a part's `loading` flag into what it shows: the
// loader only after 300 ms, kept at least 400 ms, the slow line after 10 s,
// and nothing after 30 s (timedOut). The timing is read once, when the part mounts.
export function useLoadingState(loading: boolean | undefined, timing?: Partial<LoadingTiming>): LoadingView {
  const fromContext = useContext(LoadingTimingContext);
  const [view, setView] = useState<LoadingView>(() => ({ show: false, slow: false, timedOut: false }));
  const [timer] = useState(() => createLoadingTimer(setView, { ...loadingTiming, ...fromContext, ...timing }));
  useEffect(() => {
    timer.set(!!loading);
  }, [timer, loading]);
  useEffect(
    () => () => {
      timer.dispose();
    },
    [timer],
  );
  return view;
}

export interface BusyAction<A extends unknown[]> {
  busy: boolean;
  run(...args: A): Promise<BusyResult>;
}

// useBusyAction wraps an action (sync or async) so it runs once at a time:
// `busy` is true while it runs, and a second call meanwhile is skipped.
export function useBusyAction<A extends unknown[]>(action: ((...args: A) => unknown) | undefined): BusyAction<A> {
  const [busy, setBusy] = useState(false);
  const mounted = useRef(true);
  const [guard] = useState<BusyGuard>(() => createBusyGuard((b) => mounted.current && setBusy(b)));
  const latest = useRef(action);
  latest.current = action;
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  return { busy, run: (...args: A) => guard.run((...a: A) => latest.current?.(...a), ...args) };
}

// FormBusyContext is true while the form around it submits (SanForm sets it).
export const FormBusyContext = createContext(false);

// useFormBusy says whether the form around this component is submitting; a
// custom field uses it to lock itself like the kit's fields.
export function useFormBusy(): boolean {
  return useContext(FormBusyContext);
}
