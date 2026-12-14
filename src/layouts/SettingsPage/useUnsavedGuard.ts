import { useCallback, useEffect } from 'react';
import { useTexts } from '../../i18n/context';
import { confirm } from '../../patterns/ConfirmDialog';
import { type SettingsPageTranslations, settingsPageTexts } from './texts';

export interface UnsavedGuard {
  // ask resolves true when moving on is fine: nothing is unsaved, or the
  // user chose Leave in the question (the changes are then the app's to
  // throw away). False when they chose Stay here.
  ask(): Promise<boolean>;
}

// useUnsavedGuard keeps unsaved settings from being lost. While `count` > 0:
// closing or reloading the tab makes the browser ask (beforeunload), and
// ask() asks with the kit's confirm(): "Leave without saving?", Leave /
// Stay here, the cancel button the default. The app calls it before it
// switches section or lets its router move on.
export function useUnsavedGuard(count: number, translations?: SettingsPageTranslations): UnsavedGuard {
  const texts = useTexts(settingsPageTexts, translations);
  const dirty = count > 0;

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener('beforeunload', onBeforeUnload);
    return () => removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  const ask = useCallback(async () => {
    if (count <= 0) return true;
    return confirm({
      destructive: true,
      title: texts.text('leaveTitle'),
      description: texts.count('leaveText', count),
      confirmLabel: texts.text('leave'),
      cancelLabel: texts.text('stay'),
    });
  }, [count, texts]);

  return { ask };
}
