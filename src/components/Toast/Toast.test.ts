import { afterEach, describe, expect, it } from 'vitest';
import { clockTime, codeLine, errorCode, errorMessage } from './errorInfo';
import { ERROR_TOAST_MS, isFailedMeta, notify, toaster } from './notify';

// The error toasts of guidelines section 6, "Loading", rule 6: the short code
// and time line, and how long each kind stays.

describe('errorCode', () => {
  it.each([
    [{ code: 'unavailable' }, 'UNAVAILABLE'],
    [{ code: 'TIMEOUT' }, 'TIMEOUT'],
    [{ status: 503 }, 'HTTP 503'],
    [Object.assign(new TypeError('Failed to fetch')), 'NETWORK_ERROR'],
    [Object.assign(new Error('x'), { name: 'AbortError' }), 'ABORTED'],
    [new Error('plain'), undefined],
    ['text', undefined],
    [null, undefined],
  ])('%o -> %s', (error, want) => {
    expect(errorCode(error)).toBe(want);
  });
});

describe('errorMessage', () => {
  it('reads errors, strings and message fields', () => {
    expect(errorMessage(new Error('Server did not answer'))).toBe('Server did not answer');
    expect(errorMessage('offline')).toBe('offline');
    expect(errorMessage({ message: 'nope' })).toBe('nope');
    expect(errorMessage(undefined)).toBeUndefined();
  });
});

describe('codeLine', () => {
  const at = new Date(2026, 11, 13, 14, 2);
  it('joins the code and a 24-hour time', () => {
    expect(clockTime(at)).toBe('14:02');
    expect(codeLine('HTTP 503', at)).toBe('HTTP 503 · 14:02');
    expect(codeLine(undefined, at)).toBe('14:02');
  });
});

describe('notify.failed and notify.loadError', () => {
  afterEach(() => toaster.remove());

  it('a load error stays until retry or close, with its code and Try again', () => {
    const id = notify.loadError({ title: 'Could not load runs', error: { status: 503, message: 'down' }, onRetry: () => {} });
    const t = toaster.getVisibleToasts().find((x) => x.id === id)!;
    expect(t.type).toBe('error');
    expect(t.duration).toBe(Infinity);
    expect(t.description).toBe('down');
    expect(t.action?.label).toBe('');
    expect(isFailedMeta(t.meta) && t.meta.code).toBe('HTTP 503');
  });

  it('other error toasts keep 8 s', () => {
    const id = notify.failed({ title: 'Could not save', error: new Error('Server did not answer') });
    const t = toaster.getVisibleToasts().find((x) => x.id === id)!;
    expect(t.duration).toBe(ERROR_TOAST_MS);
    expect(t.action).toBeUndefined();
    const plain = notify('Broke', 'error');
    expect(toaster.getVisibleToasts().find((x) => x.id === plain)?.duration).toBe(8000);
  });
});
