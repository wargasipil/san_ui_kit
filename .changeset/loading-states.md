---
'@wargasipil/san-ui-kit': minor
---

Add the loading states: skeletons, busy buttons and forms, the long-job window and error toasts with "Try again"
(the "Loading" rules of the guidelines).

- A new bottom layer, `src/loading`: `useLoadingState(loading)` gives every loader the same timing (nothing under
  0.3 s, at least 0.4 s once shown, a "Still loading… slow connection?" line after 10 s, `timedOut` after 30 s);
  `createLoadingTimer` is the same state machine without React; `LoadingTimingContext` changes the timing.
  `SanSkeleton` (line, lines, block, circle, pill) and `LoadingArea` build skeletons for app pages. `withTimeout`
  ends a load after 30 s with a `LoadTimeoutError` (code `TIMEOUT`). `useBusyAction` runs an action once at a time;
  `useFormBusy` tells a field that its form is submitting. New recipes `sanSkeleton` and `sanLoadingArea`.
- `loading` now draws a skeleton in the part's own shape, after 0.3 s, also over data already shown: `DataTable`
  (rows on desktop, cards on phones), `Stat` (new `loading`; `value` is optional), `NotificationPanel`,
  `NotificationsPage` and `NotificationBell` (new `loading`), `AccountPage` (new `loading`; `account` is optional
  while loading).
- `BusyButton`: disabled at once, only a spinner after 0.3 s, its width kept, `aria-busy` and the action's name; busy
  while the promise of its `onClick` runs, while its `SanForm` submits, or from `busy`. New recipe `sanBusyButton`.
- `SanForm`: a form that locks every field and button inside (one native `<fieldset disabled>`) while its
  `onSubmit` promise runs, submits once, and on a rejection unlocks and shows the error toast. New recipe `sanForm`.
- `JobDialog`: the blocking window of a long job (spinner and title, "Do not close this page.", a bar with the amount
  or the step and the time left, optional Cancel); Escape and outside clicks do not close it and the browser asks
  before leaving the page; a failed job closes it and shows the error toast. New recipe `sanJobDialog`.
- `notify.loadError` (stays until "Try again" or close) and `notify.failed` (8 s): error toasts with the message, the
  short code and the time ("HTTP 503 · 14:02") and "Try again". `errorCode`, `errorMessage`, `codeLine`,
  `ERROR_TOAST_MS` are exported. Toasts sit above AppShell's bottom bar on phones. New kit text `toast.retry`.
- Visible changes: `ConfirmDialog`'s confirm button is a `BusyButton`; a rejected `onConfirm` now shows the error
  toast instead of a line inside the dialog (kit text `confirm.failed` lost its `{error}` placeholder and the recipe
  its `error` slot). `DataTable.Loading` (the small toolbar spinner) is removed, and with it the `spinner` and
  `loadingState` slots of `sanDataTable`. Chakra's `fg.error` (field error texts) is red 700 / red 400 so it passes AA
  contrast on the kit's page and surface colours.
- New kit texts in English and Indonesian: `loading.*`, `busy.label`, `form.failed`, `job.*`, `toast.retry`.
- Docs: a new Loading page (the rules with live examples) and BusyButton, SanForm and JobDialog pages; stories for
  each in light and dark, phone and desktop.
