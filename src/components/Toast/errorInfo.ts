// The short code and time line of an error toast (guidelines section 6,
// "Loading", rule 6): "HTTP 503 · 14:02". Plain functions, tested in Node.

// errorCode picks a short code from an error: its `code` (a Connect or Node
// error code, LoadTimeoutError's TIMEOUT), an HTTP status as "HTTP 503", or
// NETWORK_ERROR for a fetch that never reached the server.
export function errorCode(error: unknown): string | undefined {
  if (error === null || typeof error !== 'object') return undefined;
  const e = error as { code?: unknown; status?: unknown; name?: unknown; message?: unknown };
  if (typeof e.code === 'string' && e.code !== '') return e.code.toUpperCase();
  if (typeof e.code === 'number') return String(e.code);
  if (typeof e.status === 'number') return `HTTP ${e.status}`;
  if (e.name === 'TypeError' && typeof e.message === 'string' && /fetch|network/i.test(e.message)) return 'NETWORK_ERROR';
  if (e.name === 'AbortError') return 'ABORTED';
  return undefined;
}

// errorMessage is the text of an error, for a toast's description.
export function errorMessage(error: unknown): string | undefined {
  if (error === undefined || error === null) return undefined;
  if (error instanceof Error) return error.message || undefined;
  if (typeof error === 'string') return error;
  const m = (error as { message?: unknown }).message;
  return typeof m === 'string' ? m : String(error);
}

// clockTime is the 24-hour time of day ("14:02"), the same in both languages.
export function clockTime(at: Date): string {
  const two = (n: number) => String(n).padStart(2, '0');
  return `${two(at.getHours())}:${two(at.getMinutes())}`;
}

// codeLine joins the code and the time: "HTTP 503 · 14:02", or the time alone.
export function codeLine(code: string | undefined, at: Date): string {
  return code ? `${code} · ${clockTime(at)}` : clockTime(at);
}
