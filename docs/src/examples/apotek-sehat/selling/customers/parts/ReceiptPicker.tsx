import { Checkbox, chakra, Stack } from '@chakra-ui/react';
import { formatMoney, useT, type Ymd } from '@wargasipil/san-ui-kit';
import { isLate, leftOf, type Receivable } from '../ledger';
import type { CustKey } from '../messages';
import { dayMonth } from '../words';

export interface ReceiptPickerProps {
  open: readonly Receivable[];
  value: readonly string[];
  onChange(value: string[]): void;
  today: Ymd;
}

// ReceiptPicker chooses the purchases on credit a payment is for: one line
// per open purchase with its receipt, its due day (red when past) and what
// is left on it.
export function ReceiptPicker({ open, value, onChange, today }: ReceiptPickerProps) {
  const { t, lang } = useT<CustKey>();
  return (
    <Stack gap="2" w="full" role="group" aria-label={t('cust.rcv.receipts')} data-testid="receipt-picker">
      {open.map((r) => (
        <Checkbox.Root
          key={r.no}
          colorPalette="brand"
          checked={value.includes(r.no)}
          onCheckedChange={(e) => onChange(e.checked === true ? [...value, r.no] : value.filter((x) => x !== r.no))}
          px="3"
          py="2"
          borderWidth="1px"
          borderColor="border"
          rounded="md"
          display="flex"
          w="full"
        >
          <Checkbox.HiddenInput />
          <Checkbox.Control />
          <Checkbox.Label flex="1" display="flex" gap="3" justifyContent="space-between" flexWrap="wrap">
            <chakra.span>
              <chakra.span fontFamily="mono">{r.no}</chakra.span>
              <chakra.span color={isLate(r, today) ? 'red.fg' : 'ink.muted'} fontWeight="normal" textStyle="sm">
                {' · '}
                {t('cust.rcv.due', { date: dayMonth(r.due, lang) })}
              </chakra.span>
            </chakra.span>
            <chakra.span fontVariantNumeric="tabular-nums" fontWeight="semibold">
              {t('cust.rcv.left', { amount: formatMoney(leftOf(r), lang) })}
            </chakra.span>
          </Checkbox.Label>
        </Checkbox.Root>
      ))}
    </Stack>
  );
}
