// The loading layer: the timing of loaders, busy actions, the skeleton
// building block and the box around a part's skeleton (guidelines section 6,
// "Loading"). It sits next to theme, i18n and icons, so every component can use it.
export { type BusyGuard, type BusyResult, createBusyGuard } from './busy';
export {
  type BusyAction,
  FormBusyContext,
  LoadingTimingContext,
  useBusyAction,
  useFormBusy,
  useLoadingState,
} from './hooks';
export { LoadingArea, type LoadingAreaProps, loadingTexts, type LoadingTranslations } from './LoadingArea';
export { SanSkeleton, type SanSkeletonProps, type SkeletonShape } from './SanSkeleton';
export { LoadTimeoutError, withTimeout } from './timeout';
export {
  createLoadingTimer,
  idleLoadingView,
  type LoadingTimer,
  type LoadingTiming,
  loadingTiming,
  type LoadingView,
} from './timing';
