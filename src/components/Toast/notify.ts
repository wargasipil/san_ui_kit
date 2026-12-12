import { createToaster } from '@chakra-ui/react';
import { errorCode, errorMessage } from './errorInfo';

// One toaster for the app. SanProvider renders <KitToaster />, so notify()
// works from anywhere (event handlers, async code, outside React).
//
// Toasts sit at the bottom right on desktop and above the bottom bar on phones
// (guidelines section 6, "Loading", rule 7): the bottom offset is the CSS
// variable --san-toast-bottom, which the `sanToast` recipe raises on phones
// while AppShell's bottom bar shows. The safe area is kept by Chakra.

export const toaster = createToaster({
  placement: 'bottom-end',
  pauseOnPageIdle: true,
  offsets: { top: '1rem', left: '1rem', right: '1rem', bottom: 'var(--san-toast-bottom, 1rem)' },
});

// toast is the toaster itself, for the full Chakra API (promise, update, dismiss).
export const toast = toaster;

export type NotifyType = 'success' | 'error' | 'warning' | 'info' | 'loading';

export interface NotifyAction {
  label: string;
  onClick(): void;
}

// The time an error toast stays (ms); other toasts stay 4 s.
export const ERROR_TOAST_MS = 8000;

// FailedToastMeta is what an error toast of notify.failed carries for the
// toaster: the short code and the time it happened.
export interface FailedToastMeta {
  kind: 'failed';
  code?: string;
  at: Date;
}

export interface NotifyFailedOptions {
  // title says what failed ("Could not load runs").
  title: string;
  // error gives the description (its message) and the short code (its code or
  // HTTP status); description and code replace them.
  error?: unknown;
  description?: string;
  code?: string;
  // onRetry adds the "Try again" action (retryLabel renames it).
  onRetry?(): void;
  retryLabel?: string;
  // persist keeps the toast until the user retries or closes it (default 8 s).
  persist?: boolean;
}

// notify shows a short message in the corner. Errors stay longer (8 s).
//
//   notify('Saved', 'success')
//   notify.failed({ title: 'Could not save', error, onRetry: save })        8 s
//   notify.loadError({ title: 'Could not load runs', error, onRetry: load }) stays
export function notify(title: string, type: NotifyType = 'info', description?: string, action?: NotifyAction): string {
  return toaster.create({ title, description, type, action, duration: type === 'error' ? ERROR_TOAST_MS : 4000 });
}

// failed is the error toast of a failed request: title, the error's message,
// a "HTTP 503 · 14:02" line and "Try again".
function failed(options: NotifyFailedOptions): string {
  const { title, error, description, code, onRetry, retryLabel, persist = false } = options;
  const meta: FailedToastMeta = { kind: 'failed', code: code ?? errorCode(error), at: new Date() };
  return toaster.create({
    title,
    description: description ?? errorMessage(error),
    type: 'error',
    // An empty label is filled with the kit's "Try again" by the toaster.
    action: onRetry ? { label: retryLabel ?? '', onClick: onRetry } : undefined,
    duration: persist ? Infinity : ERROR_TOAST_MS,
    meta,
  });
}

// loadError is the error toast of a failed load: like failed, but it stays
// until the user retries or closes it (rule 6), while the content area stays empty.
function loadError(options: Omit<NotifyFailedOptions, 'persist'>): string {
  return failed({ ...options, persist: true });
}

notify.failed = failed;
notify.loadError = loadError;

// isFailedMeta tells the toaster that a toast came from notify.failed.
export function isFailedMeta(meta: unknown): meta is FailedToastMeta {
  return typeof meta === 'object' && meta !== null && (meta as { kind?: unknown }).kind === 'failed';
}
