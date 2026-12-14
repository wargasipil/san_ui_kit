import { Button, CloseButton, Dialog, Portal, useControllableState } from '@chakra-ui/react';
import { type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { BusyButton } from '../../components/BusyButton';
import { notify } from '../../components/Toast';
import { type Translations, useTexts } from '../../i18n/context';
import type { KitKey } from '../../i18n/translate';
import { useBusyAction } from '../../loading';
import { useSlotStyles } from '../../theme/recipe';
import type { confirmDialogRecipe } from './ConfirmDialog.recipe';
import { TypeToConfirm } from './parts/TypeToConfirm';
import { typedMatches } from './typedText';

// ConfirmDialog asks before an action. onConfirm may be async: the confirm
// button is then a busy button (disabled, a spinner only, its width kept;
// guidelines section 6, "Loading", rule 3), Cancel and Escape are locked,
// and the dialog closes when the promise resolves. When it rejects, the
// dialog unlocks and stays open, and an error toast says what failed, with
// the error's code and "Try again" (rule 6). Its looks are Chakra's Dialog
// plus the `sanConfirmDialog` slot recipe.

export const confirmDialogTexts = {
  title: 'confirm.title',
  confirm: 'confirm.confirm',
  cancel: 'confirm.cancel',
  delete: 'confirm.delete',
  failed: 'confirm.failed',
  close: 'confirm.close',
  typeLabel: 'confirm.typeLabel',
} as const satisfies Record<string, KitKey>;
export type ConfirmDialogTranslations = Translations<keyof typeof confirmDialogTexts>;

export interface ConfirmDialogProps {
  // open / defaultOpen / onOpenChange: controlled or not, as Chakra's Dialog.
  // onOpenChange is called with false on Cancel, Escape, the close button,
  // and after a successful confirm.
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?(details: { open: boolean }): void;
  title?: ReactNode;
  description?: ReactNode;
  confirmLabel?: ReactNode;
  cancelLabel?: ReactNode;
  // destructive paints the confirm button red and defaults its label to Delete.
  destructive?: boolean;
  size?: 'sm' | 'md' | 'lg';
  // confirmText asks the user to type this text (a shop's name) before the
  // confirm button works: a field under the description, the button disabled
  // until the field holds exactly this text (spaces around ignored, case
  // counts). For actions that cannot be undone and replace a lot (restore a
  // backup, delete a shop). Focus then starts in the field.
  confirmText?: string;
  // confirmTextLabel is the line above that field; a string's {text} shows
  // the text in bold. Default "Type {text} to continue" (translated).
  confirmTextLabel?: ReactNode;
  onConfirm(): void | Promise<void>;
  translations?: ConfirmDialogTranslations;
}

export function ConfirmDialog({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel,
  destructive = false,
  size = 'sm',
  confirmText,
  confirmTextLabel,
  onConfirm,
  translations,
}: ConfirmDialogProps) {
  const texts = useTexts(confirmDialogTexts, translations);
  const styles = useSlotStyles<typeof confirmDialogRecipe>('sanConfirmDialog', { destructive });
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: (next) => onOpenChange?.({ open: next }),
  });
  const cancelRef = useRef<HTMLButtonElement>(null);
  const typeRef = useRef<HTMLInputElement>(null);
  const action = useBusyAction(onConfirm);
  const busy = action.busy;
  const label = confirmLabel ?? (destructive ? texts.text('delete') : texts.text('confirm'));
  const asksText = confirmText !== undefined;
  const [typed, setTyped] = useState('');
  // Each opening starts with an empty field.
  useEffect(() => {
    if (open) setTyped('');
  }, [open, confirmText]);
  const locked = confirmText !== undefined && !typedMatches(typed, confirmText);

  // confirm runs onConfirm once (a double click is ignored) and closes on success.
  const confirm = async () => {
    if (locked) return;
    const result = await action.run();
    if (result.status === 'done') setOpen(false);
    else if (result.status === 'failed') {
      notify.failed({ title: texts.text('failed'), error: result.error, onRetry: () => void confirm() });
    }
  };

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(e) => !busy && setOpen(e.open)}
      role="alertdialog"
      placement="center"
      size={size}
      closeOnInteractOutside={!busy}
      // Focus starts on Cancel, so Enter right after opening never confirms by accident.
      // With a text to type, focus starts in its field (Enter does nothing until it matches).
      initialFocusEl={() => (asksText ? typeRef.current : cancelRef.current)}
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content data-testid="confirm-dialog">
            <Dialog.Header>
              <Dialog.Title>{title ?? texts.text('title')}</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              {description && <Dialog.Description css={styles.description}>{description}</Dialog.Description>}
              {confirmText !== undefined && (
                <TypeToConfirm
                  text={confirmText}
                  label={confirmTextLabel ?? texts.text('typeLabel')}
                  value={typed}
                  onChange={setTyped}
                  onEnter={() => void confirm()}
                  disabled={busy}
                  styles={styles}
                  inputRef={typeRef}
                />
              )}
            </Dialog.Body>
            <Dialog.Footer>
              <Dialog.ActionTrigger asChild>
                <Button ref={cancelRef} variant="outline" disabled={busy}>
                  {cancelLabel ?? texts.text('cancel')}
                </Button>
              </Dialog.ActionTrigger>
              <BusyButton
                css={styles.confirm}
                busy={busy}
                busyLabel={typeof label === 'string' ? label : undefined}
                disabled={locked}
                onClick={confirm}
                data-testid="confirm-button"
              >
                {label}
              </BusyButton>
            </Dialog.Footer>
            <Dialog.CloseTrigger asChild disabled={busy}>
              <CloseButton size="sm" aria-label={texts.text('close')} />
            </Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}

// confirm() is the promise form: `if (await confirm({title, destructive: true})) ...`.
// It needs <ConfirmHost /> mounted once (SanProvider does that).

export interface ConfirmOptions extends Omit<ConfirmDialogProps, 'open' | 'defaultOpen' | 'onOpenChange' | 'onConfirm'> {
  // onConfirm runs while the confirm button is busy; a rejection keeps the
  // dialog open and shows the error toast.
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
      onOpenChange={({ open }) => {
        if (!open && !confirmed) done(false);
      }}
    />
  );
}
