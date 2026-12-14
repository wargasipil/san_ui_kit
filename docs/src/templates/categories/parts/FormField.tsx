import { Field, Text } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import type { ReactNode } from 'react';
import type { FieldError } from '../form';
import type { CatKey } from '../messages';

export interface FormFieldProps {
  label: string;
  required?: boolean;
  optional?: boolean;
  hint?: ReactNode;
  error?: FieldError;
  children: ReactNode;
}

// FormField is one field of the category dialog: its label (a star when
// required, "(optional)" when it may stay empty), the control, a hint and
// the answer of the checks under it.
export function FormField({ label, required, optional, hint, error, children }: FormFieldProps) {
  const { t } = useT<CatKey>();
  return (
    <Field.Root required={required} invalid={error !== undefined}>
      <Field.Label>
        {label}
        {required && <Field.RequiredIndicator />}
        {optional && (
          <Text as="span" color="ink.muted" fontWeight="normal">
            {t('cat.form.optional')}
          </Text>
        )}
      </Field.Label>
      {children}
      {hint && !error && <Field.HelperText>{hint}</Field.HelperText>}
      <Field.ErrorText>{error ? t(error.key, error.vars) : null}</Field.ErrorText>
    </Field.Root>
  );
}
