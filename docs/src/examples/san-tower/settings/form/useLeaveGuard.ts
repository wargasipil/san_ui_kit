import { confirm, useT } from '@wargasipil/san-ui-kit';
import { useCallback, useEffect } from 'react';
import type { SettingsKey } from './messages';

// useLeaveGuard keeps unsaved changes from being lost. While `dirty`:
// - closing or reloading the tab makes the browser ask first (beforeunload);
// - leave() asks with the kit's confirm() and resolves true when the user
//   chooses to leave. The app calls it before its router moves on.
export function useLeaveGuard(dirty: boolean): { leave(): Promise<boolean> } {
  const { t } = useT<SettingsKey>();

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener('beforeunload', onBeforeUnload);
    return () => removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  const leave = useCallback(async () => {
    if (!dirty) return true;
    return confirm({
      destructive: true,
      title: t('settings.leaveTitle'),
      description: t('settings.leaveMessage'),
      confirmLabel: t('settings.leave'),
    });
  }, [dirty, t]);

  return { leave };
}
