import { Button, CloseButton, Dialog, Portal, Text } from '@chakra-ui/react';
import { type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useT } from '../i18n/context';

// ConfirmDialog asks before an action. onConfirm may be async: the confirm
// button then shows a spinner, and the dialog closes when the promise
// resolves, or stays open showing the error when it rejects.

export interface ConfirmDialogProps {
  open: boolean;
  // onOpenChange is called with false on Cancel, Escape, the close button,
  // and after a successful confirm.
  onOpenChange(open: boolean): void;
  title?: ReactNode;
  message?: ReactNode;
  confirmLabel?: ReactNode;
  cancelLabel?: ReactNode;
  // destructive paints the confirm button red and defaults its label to Delete.
  destructive?: boolean;
  onConfirm(): void | Promise<void>;
}

function errorText(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  message,
  confirmLabel,
  cancelLabel,
  destructive,
  onConfirm,
}: ConfirmDialogProps) {
  const { t } = useT();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) setError(null);
  }, [open]);

  const confirm = async () => {
    setBusy(true);
    setError(null);
    try {
      await onConfirm();
      onOpenChange(false);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(e) => !busy && onOpenChange(e.open)}
      role="alertdialog"
      placement="center"
      closeOnInteractOutside={!busy}
      // Focus starts on Cancel, so Enter right after opening never confirms by accident.
      initialFocusEl={() => cancelRef.current}
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content data-testid="confirm-dialog">
            <Dialog.Header>
              <Dialog.Title>{title ?? t('confirm.title')}</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              {message && <Text color="ink.muted">{message}</Text>}
              {error && (
                <Text mt="3" color="red.fg" role="alert">
                  {t('confirm.failed', { error })}
                </Text>
              )}
            </Dialog.Body>
            <Dialog.Footer>
              <Dialog.ActionTrigger asChild>
                <Button ref={cancelRef} variant="outline" disabled={busy}>
                  {cancelLabel ?? t('confirm.cancel')}
                </Button>
              </Dialog.ActionTrigger>
              <Button
                colorPalette={destructive ? 'red' : 'brand'}
                loading={busy}
                onClick={confirm}
                data-testid="confirm-button"
              >
                {confirmLabel ?? (destructive ? t('confirm.delete') : t('confirm.confirm'))}
              </Button>
            </Dialog.Footer>
            <Dialog.CloseTrigger asChild disabled={busy}>
              <CloseButton size="sm" aria-label={t('toast.close')} />
            </Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}

// confirm() is the promise form: `if (await confirm({title, destructive: true})) ...`.
// It needs <ConfirmHost /> mounted once (SanProvider does that).

export interface ConfirmOptions extends Omit<ConfirmDialogProps, 'open' | 'onOpenChange' | 'onConfirm'> {
  // onConfirm runs while the dialog shows its spinner; a rejection keeps it open.
  onConfirm?(): void | Promise<void>;
}

interface Pending {
  options: ConfirmOptions;
  resolve(ok: boolean): void;
}

let current: Pending | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function confirm(options: ConfirmOptions = {}): Promise<boolean> {
  current?.resolve(false);
  return new Promise<boolean>((resolve) => {
    current = { options, resolve };
    emit();
  });
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function ConfirmHost() {
  const pending = useSyncExternalStore(subscribe, () => current, () => null);
  const [shown, setShown] = useState<Pending | null>(null);
  useEffect(() => {
    if (pending) setShown(pending);
  }, [pending]);
  const done = (ok: boolean) => {
    if (!pending) return;
    pending.resolve(ok);
    if (current === pending) current = null;
    emit();
  };
  const o = (pending ?? shown)?.options ?? {};
  let confirmed = false;
  return (
    <ConfirmDialog
      {...o}
      open={pending !== null}
      onConfirm={async () => {
        await o.onConfirm?.();
        confirmed = true;
        done(true);
      }}
      onOpenChange={(open) => {
        if (!open && !confirmed) done(false);
      }}
    />
  );
}
