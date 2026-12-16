import { type DateValue, Field, parseDate, Stack, Text } from '@chakra-ui/react';
import { DateRangePicker, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import type { DemoKey } from '../demoMessages';

// The period of a report: the last 30 days to start with. Pick a quick
// choice, or tap the first and the last day, then Apply. Typing works too:
// 1/12-13/12.
export default function DateRangePickerBasic() {
  const { t, n } = useT<DemoKey>();
  const today = parseDate(new Date());
  const [period, setPeriod] = useState<DateValue[]>([today.subtract({ days: 29 }), today]);
  const [days, setDays] = useState(30);
  const [from, to] = period.map(String);
  return (
    <Stack gap="3" maxW="sm" minH="30rem">
      <Field.Root>
        <Field.Label>{t('demo.date.period')}</Field.Label>
        <DateRangePicker
          value={period}
          onValueChange={(d) => {
            setPeriod(d.value);
            setDays(d.days);
          }}
          max={today}
          label={t('demo.date.period')}
        />
      </Field.Root>
      <Text textStyle="sm" color="ink.muted">
        {t('demo.sentValue', { value: from ? n('demo.date.range', days, { from, to }) : t('demo.none') })}
      </Text>
    </Stack>
  );
}
