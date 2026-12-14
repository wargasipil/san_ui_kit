import { Field } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import type { ReactNode } from 'react';
import type { FieldError } from '../form';
import type { UserKey } from '../messages';

export interface FormFieldProps {
  label: string;
  required?: boolean;
  hint?: ReactNode;
  error?: FieldError;
  children: ReactNode;
  testId?: string;
}

// FormField is one field of the user dialog: its label (a star when
// required), the control, a hint and the answer of the checks under it.
export function FormField({ label, required, hint, error, children, testId }: FormFieldProps) {
  const { t } = useT<UserKey>();
  return (
    <Field.Root required={required} invalid={error !== undefined} data-testid={testId}>
      <Field.Label>
        {label}
        {required && <Field.RequiredIndicator />}
      </Field.Label>
      {children}
      {hint && !error && <Field.HelperText>{hint}</Field.HelperText>}
      <Field.ErrorText>{error ? t(error.key, error.vars) : null}</Field.ErrorText>
    </Field.Root>
  );
}
