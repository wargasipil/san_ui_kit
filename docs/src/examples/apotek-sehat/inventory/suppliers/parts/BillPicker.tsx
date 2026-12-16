import { Checkbox, chakra, Stack } from '@chakra-ui/react';
import { formatMoney, useT, type Ymd } from '@wargasipil/san-ui-kit';
import { type Bill, dueState, leftOf } from '../ledger';
import type { SupKey } from '../messages';
import { dayMonth } from '../words';

export interface BillPickerProps {
  bills: readonly Bill[];
  value: readonly string[];
  onChange(value: string[]): void;
  today: Ymd;
}

// BillPicker chooses the bills a payment is for: one line per unpaid bill
// with its PO, its due day (red when past) and what is left on it.
export function BillPicker({ bills, value, onChange, today }: BillPickerProps) {
  const { t, lang } = useT<SupKey>();
  return (
    <Stack gap="2" w="full" role="group" aria-label={t('sup.pay.bills')} data-testid="bill-picker">
      {bills.map((b) => {
        const late = dueState(b, today) === 'late';
        return (
          <Checkbox.Root
            key={b.po}
            colorPalette="brand"
            checked={value.includes(b.po)}
            onCheckedChange={(e) => onChange(e.checked === true ? [...value, b.po] : value.filter((x) => x !== b.po))}
            px="3"
            py="2"
            borderWidth="1px"
            borderColor="border"
            rounded="md"
            display="flex"
            w="full"
            data-testid={`bill-${b.po}`}
          >
            <Checkbox.HiddenInput />
            <Checkbox.Control />
            <Checkbox.Label flex="1" display="flex" gap="3" justifyContent="space-between" flexWrap="wrap">
              <chakra.span>
                <chakra.span fontFamily="mono">{b.po}</chakra.span>
                <chakra.span color={late ? 'red.fg' : 'ink.muted'} fontWeight="normal" textStyle="sm">
                  {' · '}
                  {t('sup.pay.billDue', { date: dayMonth(b.due, lang) })}
                </chakra.span>
              </chakra.span>
              <chakra.span fontVariantNumeric="tabular-nums" fontWeight="semibold">
                {t('sup.pay.billLeft', { amount: formatMoney(leftOf(b), lang) })}
              </chakra.span>
            </Checkbox.Label>
          </Checkbox.Root>
        );
      })}
    </Stack>
  );
}
