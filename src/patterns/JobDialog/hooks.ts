import { useEffect, useRef } from 'react';

// The hooks behind JobDialog: the browser's "leave this page?" question while
// a job runs, and the moment a job turns from running to failed.

// useLeaveWarning makes the browser ask before the page is closed or
// reloaded while `active` (the browser shows its own text).
export function useLeaveWarning(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      // Older browsers ask only when returnValue is set.
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [active]);
}

// useStartedAt is the time the job started running (reset each time it starts again).
export function useStartedAt(running: boolean): number {
  const startedAt = useRef(Date.now());
  const wasRunning = useRef(false);
  if (running && !wasRunning.current) startedAt.current = Date.now();
  wasRunning.current = running;
  return startedAt.current;
}

// useOnFailure calls onFailure once when the status turns to failed.
export function useOnFailure(status: string, onFailure: () => void) {
  const previous = useRef(status);
  const latest = useRef(onFailure);
  latest.current = onFailure;
  useEffect(() => {
    if (status === 'failed' && previous.current !== 'failed') latest.current();
    previous.current = status;
  }, [status]);
}
