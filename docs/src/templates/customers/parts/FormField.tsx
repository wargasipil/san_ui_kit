import { Field, Text } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import type { ReactNode } from 'react';
import type { FieldError } from '../form';
import type { CustKey } from '../messages';

export interface FormFieldProps {
  label: string;
  required?: boolean;
  optional?: boolean;
  hint?: ReactNode;
  error?: FieldError;
  children: ReactNode;
  testId?: string;
}

// FormField is one field of the customer dialogs: its label (a star when
// required, "(optional)" when it may stay empty), the control, a hint and
// the answer of the checks under it.
export function FormField({ label, required, optional, hint, error, children, testId }: FormFieldProps) {
  const { t } = useT<CustKey>();
  return (
    <Field.Root required={required} invalid={error !== undefined} data-testid={testId}>
      <Field.Label>
        {label}
        {required && <Field.RequiredIndicator />}
        {optional && (
          <Text as="span" color="ink.muted" fontWeight="normal">
            {t('cust.form.optional')}
          </Text>
        )}
      </Field.Label>
      {children}
      {hint && !error && <Field.HelperText>{hint}</Field.HelperText>}
      <Field.ErrorText>{error ? t(error.key, error.vars) : null}</Field.ErrorText>
    </Field.Root>
  );
}
