import { Field, Stack, Text } from '@chakra-ui/react';
import { CodeInput, notify, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import type { DemoKey } from '../demoMessages';

// Type the code, or paste "482 915" into the first box: every box fills.
// onComplete fires when the last box gets its digit.
export default function CodeInputBasic() {
  const { t } = useT<DemoKey>();
  const [code, setCode] = useState('');
  return (
    <Stack gap="3" maxW="sm">
      <Field.Root>
        <Field.Label>{t('auth.code')}</Field.Label>
        <CodeInput
          name="code"
          value={code}
          onValueChange={({ value }) => setCode(value)}
          onComplete={({ value }) => notify(t('demo.code.checking', { code: value }), 'info')}
        />
      </Field.Root>
      <Text textStyle="sm" color="ink.muted">
        {t('demo.value', { value: code === '' ? t('demo.empty') : code })}
      </Text>
    </Stack>
  );
}
