import { chakra, Portal, Spinner, Toast, Toaster } from '@chakra-ui/react';
import { type Translations, useTexts } from '../../i18n/context';
import type { KitKey } from '../../i18n/translate';
import { useSlotStyles } from '../../theme/recipe';
import { codeLine } from './errorInfo';
import { isFailedMeta, toaster } from './notify';
import type { toastRecipe } from './Toast.recipe';

// KitToaster draws the app's toasts (SanProvider renders it). Its looks are
// the `sanToast` slot recipe on top of Chakra's toast. An error toast of
// notify.failed / notify.loadError shows the error's message, a line with
// the short code and the time, and "Try again" under the text.

export const toastTexts = { close: 'toast.close', retry: 'toast.retry' } as const satisfies Record<string, KitKey>;
export type ToastTranslations = Translations<keyof typeof toastTexts>;

export interface KitToasterProps {
  // translations replaces the close button's label and the "Try again" action.
  translations?: ToastTranslations;
}

export function KitToaster({ translations }: KitToasterProps) {
  const texts = useTexts(toastTexts, translations);
  const styles = useSlotStyles<typeof toastRecipe>('sanToast');
  return (
    <Portal>
      <Toaster toaster={toaster} css={styles.toaster}>
        {(item) => {
          const failed = isFailedMeta(item.meta) ? item.meta : null;
          return (
            <Toast.Root css={styles.root} data-failed={failed ? '' : undefined}>
              {item.type === 'loading' ? <Spinner size="sm" css={styles.spinner} /> : <Toast.Indicator />}
              <chakra.div css={styles.body}>
                {item.title && <Toast.Title>{item.title}</Toast.Title>}
                {item.description && <Toast.Description>{item.description}</Toast.Description>}
                {failed && (
                  <chakra.span css={styles.code} data-testid="toast-code">
                    {codeLine(failed.code, failed.at)}
                  </chakra.span>
                )}
                {failed && item.action && (
                  <Toast.ActionTrigger css={styles.retry}>{item.action.label || texts.text('retry')}</Toast.ActionTrigger>
                )}
              </chakra.div>
              {!failed && item.action && <Toast.ActionTrigger>{item.action.label}</Toast.ActionTrigger>}
              {item.closable !== false && <Toast.CloseTrigger aria-label={texts.text('close')} />}
            </Toast.Root>
          );
        }}
      </Toaster>
    </Portal>
  );
}
