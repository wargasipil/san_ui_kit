import { Field, parseDate, Stack, Text } from '@chakra-ui/react';
import { DateTimePicker, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import type { DemoKey } from '../demoMessages';

// Schedule a post for a day and a time. The value is a JS Date in the user's
// time zone; the ISO string (with the offset) is what goes to the server.
// Type "18/12 2010" to try the typing.
export default function DateTimePickerBasic() {
  const { t } = useT<DemoKey>();
  const [iso, setIso] = useState<string | null>(null);
  return (
    <Stack gap="3" maxW="sm" minH="30rem">
      <Field.Root>
        <Field.Label>{t('demo.date.postAt')}</Field.Label>
        <DateTimePicker
          onValueChange={(d) => setIso(d.iso)}
          min={parseDate(new Date())}
          label={t('demo.date.postAt')}
        />
      </Field.Root>
      <Text textStyle="sm" color="ink.muted">
        {t('demo.sentValue', { value: iso ?? t('demo.none') })}
      </Text>
    </Stack>
  );
}
