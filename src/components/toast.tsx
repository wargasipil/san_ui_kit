import { createToaster, Portal, Spinner, Stack, Toast, Toaster } from '@chakra-ui/react';
import { useT } from '../i18n/context';

// One toaster for the app. SanProvider renders <KitToaster />, so notify()
// works from anywhere (event handlers, async code, outside React).

export const toaster = createToaster({ placement: 'bottom-end', pauseOnPageIdle: true });

// toast is the toaster itself, for the full Chakra API (promise, update, dismiss).
export const toast = toaster;

export type NotifyType = 'success' | 'error' | 'warning' | 'info' | 'loading';

export interface NotifyAction {
  label: string;
  onClick(): void;
}

// notify shows a short message in the corner. Errors stay longer (8 s).
export function notify(title: string, type: NotifyType = 'info', description?: string, action?: NotifyAction): string {
  return toaster.create({ title, description, type, action, duration: type === 'error' ? 8000 : 4000 });
}

export function KitToaster() {
  const { t } = useT();
  return (
    <Portal>
      <Toaster toaster={toaster} insetInline={{ mdDown: '4' }}>
        {(item) => (
          <Toast.Root width={{ md: 'sm' }}>
            {item.type === 'loading' ? <Spinner size="sm" color="brand.fg" /> : <Toast.Indicator />}
            <Stack gap="1" flex="1" maxWidth="100%">
              {item.title && <Toast.Title>{item.title}</Toast.Title>}
              {item.description && <Toast.Description>{item.description}</Toast.Description>}
            </Stack>
            {item.action && <Toast.ActionTrigger>{item.action.label}</Toast.ActionTrigger>}
            {item.closable !== false && <Toast.CloseTrigger aria-label={t('toast.close')} />}
          </Toast.Root>
        )}
      </Toaster>
    </Portal>
  );
}
