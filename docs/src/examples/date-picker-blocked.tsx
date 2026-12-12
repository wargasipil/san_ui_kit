import { type DateValue, Field, parseDate, Stack } from '@chakra-ui/react';
import { DatePicker, useT } from '@wargasipil/san-ui-kit';
import type { DemoKey } from '../demoMessages';

// Deliveries: only weekdays in the next 60 days. Saturdays, Sundays and the
// days out of range are faded and cannot be chosen, by click or by typing.
const isWeekend = (d: DateValue) => {
  const w = new Date(d.year, d.month - 1, d.day).getDay();
  return w === 0 || w === 6;
};

export default function DatePickerBlocked() {
  const { t } = useT<DemoKey>();
  const today = parseDate(new Date());
  return (
    <Stack maxW="sm" minH="26rem">
      <Field.Root>
        <Field.Label>{t('demo.date.deliveryDay')}</Field.Label>
        <DatePicker
          min={today}
          max={today.add({ days: 60 })}
          isDateUnavailable={isWeekend}
          label={t('demo.date.deliveryDay')}
        />
      </Field.Root>
    </Stack>
  );
}
