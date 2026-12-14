import { chakra, Field } from '@chakra-ui/react';
import { FormDialog, PasswordInput, useT } from '@wargasipil/san-ui-kit';
import { CheckIcon, CircleIcon } from 'lucide-react';
import { useState } from 'react';
import type { ProfKey } from '../messages';
import { checkPassword, type PasswordField, type PasswordRule, passwordRules } from '../profile';

export interface PasswordDialogProps {
  open: boolean;
  onOpenChange(details: { open: boolean }): void;
  onChanged(): void;
}

const rules: readonly PasswordRule[] = ['length', 'mix', 'differs'];

// PasswordDialog changes the password (a small FormDialog): the current one,
// the new one with its checks ticked off while typing, and the repeat. Save
// shows what is still wrong under its field.
export function PasswordDialog({ open, onOpenChange, onChanged }: PasswordDialogProps) {
  const { t } = useT<ProfKey>();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [repeat, setRepeat] = useState('');
  const [errors, setErrors] = useState<Partial<Record<PasswordField, string>>>({});
  const passed = passwordRules(current, next);
  const error = (f: PasswordField) => (errors[f] ? t(errors[f] as ProfKey) : null);

  const reset = () => {
    setCurrent('');
    setNext('');
    setRepeat('');
    setErrors({});
  };

  return (
    <FormDialog
      open={open}
      onOpenChange={(d) => {
        if (!d.open) reset();
        onOpenChange(d);
      }}
      size="sm"
      title={t('prof.changePassword')}
      description={t('prof.pw.text')}
      saveLabel={t('prof.changePassword')}
      onSubmit={async () => {
        const found = checkPassword(current, next, repeat);
        setErrors(found);
        if (Object.keys(found).length > 0) return false;
        await new Promise((r) => setTimeout(r, 500));
        onChanged();
        reset();
      }}
    >
      <Field.Root invalid={errors.current !== undefined}>
        <Field.Label>{t('prof.pw.current')}</Field.Label>
        <PasswordInput
          autoComplete="current-password"
          value={current}
          onChange={(e) => setCurrent(e.currentTarget.value)}
          data-testid="prof-current"
        />
        <Field.ErrorText>{error('current')}</Field.ErrorText>
      </Field.Root>
      <Field.Root invalid={errors.next !== undefined}>
        <Field.Label>{t('prof.pw.new')}</Field.Label>
        <PasswordInput
          autoComplete="new-password"
          value={next}
          onChange={(e) => setNext(e.currentTarget.value)}
          data-testid="prof-new"
        />
        <chakra.ul listStyle="none" m="0" p="0" mt="1" aria-label={t('prof.pw.rules')} data-testid="prof-rules">
          {rules.map((r) => (
            <chakra.li
              key={r}
              display="flex"
              alignItems="center"
              gap="1.5"
              textStyle="xs"
              color={passed[r] ? 'green.fg' : 'ink.muted'}
              data-passed={passed[r] ? '' : undefined}
            >
              {passed[r] ? <CheckIcon size={12} aria-hidden="true" /> : <CircleIcon size={12} aria-hidden="true" />}
              {t(`prof.pw.rule.${r}`)}
              <chakra.span srOnly>{passed[r] ? t('prof.pw.ok') : t('prof.pw.missing')}</chakra.span>
            </chakra.li>
          ))}
        </chakra.ul>
        <Field.ErrorText>{error('next')}</Field.ErrorText>
      </Field.Root>
      <Field.Root invalid={errors.repeat !== undefined}>
        <Field.Label>{t('prof.pw.repeat')}</Field.Label>
        <PasswordInput autoComplete="new-password" value={repeat} onChange={(e) => setRepeat(e.currentTarget.value)} />
        <Field.ErrorText>{error('repeat')}</Field.ErrorText>
      </Field.Root>
    </FormDialog>
  );
}
