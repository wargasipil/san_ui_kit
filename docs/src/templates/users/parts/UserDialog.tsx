import { Field, Input, NativeSelect, Switch } from '@chakra-ui/react';
import { FormDialog, PasswordInput, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import { newRoles } from '../access';
import { branches, type User } from '../data';
import { checkForm, fields, type FormErrors, formOf, readForm, type UserForm } from '../form';
import type { UserKey } from '../messages';
import { FormField } from './FormField';

export interface UserDialogProps {
  open: boolean;
  onOpenChange(details: { open: boolean }): void;
  list: readonly User[];
  // editing is the user being edited; without it the dialog adds one.
  editing?: User;
  // onSave sends the form; the dialog closes when it resolves.
  onSave(form: UserForm): Promise<unknown>;
}

// UserDialog adds or edits a user (guidelines section 6, "Creating things"):
// a few fields, so a dialog in the middle of the page, full screen on
// phones. Name and email are required; the email must look like one and be
// free. The role select says in one line what each role may do. A new
// account gets an invitation by email (on at first) or a temporary password.
// The status is not here: it is a menu action. The owner's role and branch
// are locked.
export function UserDialog({ open, onOpenChange, list, editing, onSave }: UserDialogProps) {
  const { t } = useT<UserKey>();
  const [errors, setErrors] = useState<FormErrors>({});
  const [invite, setInvite] = useState(true);
  const start = editing ? formOf(editing) : { name: '', email: '', role: 'cashier', branch: 'melati' };
  const owner = editing?.role === 'owner';
  const roleChoices = owner ? (['owner'] as const) : newRoles;

  return (
    <FormDialog
      // A new key each time it opens, so the fields start from the right values.
      key={open ? (editing?.id ?? 'new') : 'closed'}
      open={open}
      onOpenChange={(d) => {
        if (!d.open) {
          setErrors({});
          setInvite(true);
        }
        onOpenChange(d);
      }}
      title={editing ? t('user.form.editTitle') : t('user.form.addTitle')}
      description={editing ? undefined : t('user.form.addDescription')}
      onSubmit={async ({ data, form: el }) => {
        const form = readForm(data, editing);
        const found = checkForm(form, list, editing);
        setErrors(found);
        const first = fields.find((f) => found[f]);
        if (first) {
          // Focus goes to the first field that needs an answer.
          (el.elements.namedItem(first) as HTMLElement | null)?.focus();
          return false;
        }
        await onSave(form);
      }}
    >
      <FormField label={t('user.form.name')} required error={errors.name}>
        <Input name="name" defaultValue={start.name} placeholder={t('user.form.namePlaceholder')} />
      </FormField>
      <FormField label={t('user.form.email')} required hint={t('user.form.emailHint')} error={errors.email}>
        <Input name="email" type="email" defaultValue={start.email} placeholder={t('user.form.emailPlaceholder')} />
      </FormField>
      <FormField label={t('user.form.role')} hint={owner ? t('user.form.roleOwner') : t('user.form.roleHint')}>
        <NativeSelect.Root disabled={owner}>
          <NativeSelect.Field name="role" defaultValue={start.role} data-testid="user-role">
            {roleChoices.map((r) => (
              <option key={r} value={r}>
                {t('user.form.roleOption', { role: t(`user.role.${r}`), text: t(`user.form.roleText.${r}`) })}
              </option>
            ))}
          </NativeSelect.Field>
          <NativeSelect.Indicator />
        </NativeSelect.Root>
      </FormField>
      <FormField label={t('user.form.branch')}>
        <NativeSelect.Root disabled={owner}>
          <NativeSelect.Field name="branch" defaultValue={start.branch} data-testid="user-branch">
            {branches.map((b) => (
              <option key={b} value={b}>
                {t(`user.branch.${b}`)}
              </option>
            ))}
          </NativeSelect.Field>
          <NativeSelect.Indicator />
        </NativeSelect.Root>
      </FormField>
      {!editing && (
        <Field.Root>
          <Switch.Root
            name="invite"
            colorPalette="brand"
            checked={invite}
            onCheckedChange={(e) => setInvite(e.checked)}
            data-testid="user-invite"
          >
            <Switch.HiddenInput />
            <Switch.Control>
              <Switch.Thumb />
            </Switch.Control>
            <Switch.Label>{t('user.form.invite')}</Switch.Label>
          </Switch.Root>
          <Field.HelperText>{t('user.form.inviteHint')}</Field.HelperText>
        </Field.Root>
      )}
      {!editing && !invite && (
        <FormField label={t('user.form.password')} required hint={t('user.form.passwordHint')} error={errors.password}>
          <PasswordInput name="password" autoComplete="new-password" size="md" rules />
        </FormField>
      )}
    </FormDialog>
  );
}
