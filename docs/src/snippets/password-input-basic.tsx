import { Field, Stack } from '@chakra-ui/react';
import { PasswordInput, useT } from '@wargasipil/san-ui-kit';

// A sign-in password (show / hide only) and a new password with the
// strength bar and the default rules: 8 characters, a number, a capital.
export default function PasswordInputBasic() {
  const { t } = useT();
  return (
    <Stack gap="5" maxW="sm">
      <Field.Root>
        <Field.Label>{t('auth.password')}</Field.Label>
        <PasswordInput name="password" autoComplete="current-password" defaultValue="secret123" />
      </Field.Root>
      <Field.Root>
        <Field.Label>{t('auth.newPassword')}</Field.Label>
        <PasswordInput name="new-password" autoComplete="new-password" strength rules defaultValue="kopipagi1" />
      </Field.Root>
    </Stack>
  );
}
