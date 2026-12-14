import { Field, Text } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import type { ReactNode } from 'react';
import type { FieldError } from '../checks';
import type { ProdKey } from '../messages';

export interface FormFieldProps {
  label: string;
  required?: boolean;
  optional?: boolean;
  hint?: ReactNode;
  error?: FieldError;
  // srOnly keeps the label for screen readers only (the unit rows after the first).
  srOnly?: boolean;
  children: ReactNode;
}

// FormField is one field of the medicine form: its label (a star when
// required, "(optional)" when it may stay empty), the control, a hint and
// the answer of the checks under it.
export function FormField({ label, required, optional, hint, error, srOnly, children }: FormFieldProps) {
  const { t } = useT<ProdKey>();
  return (
    <Field.Root required={required} invalid={error !== undefined}>
      <Field.Label srOnly={srOnly}>
        {label}
        {required && <Field.RequiredIndicator />}
        {optional && (
          <Text as="span" color="ink.muted" fontWeight="normal">
            {t('prod.form.optional')}
          </Text>
        )}
      </Field.Label>
      {children}
      {hint && !error && <Field.HelperText>{hint}</Field.HelperText>}
      <Field.ErrorText>{error ? t(error.key, error.vars) : null}</Field.ErrorText>
    </Field.Root>
  );
}
