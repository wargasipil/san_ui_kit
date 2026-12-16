import { Field, Input, Text, Textarea } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import type { FieldError } from '../form';
import type { MfKey } from '../messages';

export interface FormFieldProps {
  name: string;
  label: string;
  defaultValue?: string;
  placeholder?: string;
  hint?: string;
  error?: FieldError;
  required?: boolean;
  optional?: boolean;
  multiline?: boolean;
  type?: 'text' | 'email' | 'tel';
}

// FormField is one field of the manufacturer form: its label (a star when
// required, "(optional)" when it may stay empty), the input, a hint and the
// answer of the checks under it.
export function FormField({ name, label, defaultValue, placeholder, hint, error, required, optional, multiline, type }: FormFieldProps) {
  const { t } = useT<MfKey>();
  return (
    <Field.Root required={required} invalid={error !== undefined}>
      <Field.Label>
        {label}
        {required && <Field.RequiredIndicator />}
        {optional && (
          <Text as="span" color="ink.muted" fontWeight="normal">
            {t('mf.form.optional')}
          </Text>
        )}
      </Field.Label>
      {multiline ? (
        <Textarea name={name} defaultValue={defaultValue} placeholder={placeholder} rows={3} autoresize />
      ) : (
        <Input name={name} type={type} defaultValue={defaultValue} placeholder={placeholder} />
      )}
      {hint && !error && <Field.HelperText>{hint}</Field.HelperText>}
      <Field.ErrorText>{error ? t(error.key, error.vars) : null}</Field.ErrorText>
    </Field.Root>
  );
}
