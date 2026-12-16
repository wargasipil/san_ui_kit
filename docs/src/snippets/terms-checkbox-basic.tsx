import { Field, Stack } from '@chakra-ui/react';
import { TermsCheckbox, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';

// The terms box of a sign-up form. The links open in a new tab, so what was
// typed stays; leaving it unchecked marks the field.
export default function TermsCheckboxBasic() {
  const { t } = useT();
  const [agreed, setAgreed] = useState(false);
  return (
    <Stack maxW="sm">
      <Field.Root invalid={!agreed}>
        <TermsCheckbox
          name="terms"
          termsHref="https://example.com/terms"
          privacyHref="https://example.com/privacy"
          checked={agreed}
          onCheckedChange={({ checked }) => setAgreed(checked)}
        />
        <Field.ErrorText>{t('terms.required')}</Field.ErrorText>
      </Field.Root>
    </Stack>
  );
}
