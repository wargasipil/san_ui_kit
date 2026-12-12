import { Field, Stack } from '@chakra-ui/react';
import { type PasswordRule, PasswordInput, useT } from '@wargasipil/san-ui-kit';
import type { DemoKey } from '../demoMessages';

// An app's own rules replace the default checklist; each rule has a label
// (in the app's language) and a test.
export default function PasswordInputRules() {
  const { t } = useT<DemoKey>();
  const rules: PasswordRule[] = [
    { id: 'long', label: t('demo.password.long'), test: (p) => p.length >= 12 },
    { id: 'noSpace', label: t('demo.password.noSpace'), test: (p) => !/\s/.test(p) },
    { id: 'notEmail', label: t('demo.password.notEmail'), test: (p) => !p.includes('san@') },
  ];
  return (
    <Stack gap="5" maxW="sm">
      <Field.Root>
        <Field.Label>{t('auth.newPassword')}</Field.Label>
        <PasswordInput name="password" autoComplete="new-password" strength rules={rules} defaultValue="long enough" />
      </Field.Root>
    </Stack>
  );
}
