import { type DateValue, Field, parseDate, Stack, Text } from '@chakra-ui/react';
import { DatePicker, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import type { DemoKey } from '../demoMessages';

// Schedule a post: past days are blocked, 25 December is a holiday (red).
// Click the calendar button, or type a date such as 30/6 or 181226.
export default function DatePickerBasic() {
  const { t } = useT<DemoKey>();
  const [date, setDate] = useState<DateValue | null>(null);
  const [iso, setIso] = useState<string | null>(null);
  const today = parseDate(new Date());
  return (
    <Stack gap="3" maxW="sm" minH="26rem">
      <Field.Root>
        <Field.Label>{t('demo.date.postDate')}</Field.Label>
        <DatePicker
          value={date}
          onValueChange={(d) => {
            setDate(d.value);
            setIso(d.iso);
          }}
          min={today}
          holidays={[`${today.year}-12-25`]}
          label={t('demo.date.postDate')}
          name="postDate"
        />
      </Field.Root>
      <Text textStyle="sm" color="ink.muted">
        {t('demo.sentValue', { value: iso ?? t('demo.none') })}
      </Text>
    </Stack>
  );
}
