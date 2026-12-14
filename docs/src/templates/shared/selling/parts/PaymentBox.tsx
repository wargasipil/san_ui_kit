import { Button, Field, Flex, Grid, HStack, SimpleGrid, Text } from '@chakra-ui/react';
import { addDays, formatMoney, formatShortDate, MoneyInput, useT } from '@wargasipil/san-ui-kit';
import { BanknoteIcon, CalendarClockIcon, QrCodeIcon } from 'lucide-react';
import { quickAmounts } from '../cart';
import { today } from '../data';
import type { SellKey } from '../textsEn';
import type { CashierState, Method } from '../useCashier';
import { money } from '../words';

const methods: Method[] = ['qris', 'debit', 'wallet'];

// PaymentBox is how the sale is paid: Cash or Card / QRIS (and Pay later for
// a customer with payment terms). Cash takes the amount paid, typed or
// picked from the quick amounts (exact, then round amounts), and shows the
// change in green; card / QRIS picks the method.
export function PaymentBox({ s }: { s: CashierState }) {
  const { t, lang } = useT<SellKey>();
  const terms = s.customer?.termDays ?? null;
  const modes = [
    { value: 'cash' as const, label: t('sell.pay.cash'), Icon: BanknoteIcon },
    { value: 'other' as const, label: t('sell.pay.other'), Icon: QrCodeIcon },
    ...(terms ? [{ value: 'credit' as const, label: t('sell.pay.credit'), Icon: CalendarClockIcon }] : []),
  ];
  const change = (s.paid ?? 0) - s.total;
  return (
    <>
      <Grid templateColumns={`repeat(${modes.length}, 1fr)`} gap="2" role="group" aria-label={t('sell.payLabel')}>
        {modes.map(({ value, label, Icon }) => (
          <Button
            key={value}
            variant={s.pay === value ? 'subtle' : 'outline'}
            colorPalette={s.pay === value ? 'brand' : 'gray'}
            borderColor={s.pay === value ? 'brand.solid' : undefined}
            aria-pressed={s.pay === value}
            onClick={() => s.setPay(value)}
            data-testid={`pay-${value}`}
          >
            <Icon />
            {label}
          </Button>
        ))}
      </Grid>
      {s.pay === 'cash' && (
        <>
          <Field.Root mt="3" gap="1">
            <Field.Label color="ink.muted" fontWeight="normal">
              {t('sell.paid')}
            </Field.Label>
            <MoneyInput value={s.paid} onValueChange={({ value }) => s.setPaid(value)} size="lg" data-testid="pos-paid" />
          </Field.Root>
          <SimpleGrid columns={4} gap="2" mt="2">
            {[s.total, ...quickAmounts(s.total)].map((v, i) => (
              <Button key={v} size="sm" variant="outline" disabled={s.total === 0} onClick={() => s.setPaid(v)} data-testid={`quick-${i}`}>
                {i === 0 ? t('sell.exact') : formatMoney(v, lang, { currency: '' })}
              </Button>
            ))}
          </SimpleGrid>
          <Flex justify="space-between" mt="3" fontWeight="semibold">
            <Text>{t('sell.changeDue')}</Text>
            <Text color={change >= 0 && s.paid !== null ? 'green.fg' : 'ink.muted'} fontVariantNumeric="tabular-nums" data-testid="pos-change">
              {s.paid !== null && change >= 0 ? money(change, lang) : '—'}
            </Text>
          </Flex>
        </>
      )}
      {s.pay === 'other' && (
        <HStack mt="3" gap="2" role="group" aria-label={t('sell.method')} wrap="wrap">
          {methods.map((m) => (
            <Button
              key={m}
              size="sm"
              variant={s.method === m ? 'subtle' : 'outline'}
              colorPalette={s.method === m ? 'brand' : 'gray'}
              aria-pressed={s.method === m}
              onClick={() => s.setMethod(m)}
              data-testid={`method-${m}`}
            >
              {t(`sell.methodName.${m}`)}
            </Button>
          ))}
        </HStack>
      )}
      {s.pay === 'credit' && terms && (
        <Text mt="3" textStyle="sm" color="ink.muted" data-testid="pos-credit-note">
          {t('sell.creditNote', { n: terms, date: formatShortDate(addDays(today, terms), lang) })}
        </Text>
      )}
    </>
  );
}
