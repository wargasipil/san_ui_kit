// The countdown of ResendCode, without React.

// secondsLeft is the whole seconds from `now` until `until` (rounded up, never below 0).
export function secondsLeft(until: number, now: number): number {
  return Math.max(0, Math.ceil((until - now) / 1000));
}

// formatCountdown writes seconds as m:ss ("0:42", "1:05", "12:00").
export function formatCountdown(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
