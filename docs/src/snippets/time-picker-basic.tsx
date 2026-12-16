import { Field, Stack, Text } from '@chakra-ui/react';
import { TimePicker, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import type { DemoKey } from '../demoMessages';

// Opening hours: 08:00 to 17:00, every 15 minutes. Type 930 or 9.30 as well.
export default function TimePickerBasic() {
  const { t } = useT<DemoKey>();
  const [time, setTime] = useState<string | null>('09:30');
  return (
    <Stack gap="3" maxW="xs" minH="24rem">
      <Field.Root>
        <Field.Label>{t('demo.time.opensAt')}</Field.Label>
        <TimePicker
          value={time}
          onValueChange={(d) => setTime(d.value)}
          step={15}
          min="08:00"
          max="17:00"
          label={t('demo.time.opensAt')}
        />
      </Field.Root>
      <Text textStyle="sm" color="ink.muted">
        {t('demo.value', { value: time ?? t('demo.none') })}
      </Text>
    </Stack>
  );
}
