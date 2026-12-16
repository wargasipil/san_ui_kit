import { Field, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { formatMoney, MoneyInput, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import type { DemoKey } from '../demoMessages';

// Two money fields and the result of both: the value is a number, and the
// field groups its digits as you type, in the language of the page.
export default function MoneyInputBasic() {
  const { t, lang } = useT<DemoKey>();
  const [amount, setAmount] = useState<number | null>(12000000);
  const [fee, setFee] = useState<number | null>(null);
  const total = (amount ?? 0) + (fee ?? 0);
  return (
    <Stack gap="3" maxW="md">
      <SimpleGrid columns={{ base: 1, sm: 2 }} gap="3">
        <Field.Root required>
          <Field.Label>
            {t('demo.money.amount')}
            <Field.RequiredIndicator />
          </Field.Label>
          <MoneyInput value={amount} onValueChange={({ value }) => setAmount(value)} name="amount" />
        </Field.Root>
        <Field.Root>
          <Field.Label>{t('demo.money.fee')}</Field.Label>
          <MoneyInput value={fee} onValueChange={({ value }) => setFee(value)} name="fee" />
        </Field.Root>
      </SimpleGrid>
      <Text textStyle="sm" color="ink.muted" fontVariantNumeric="tabular-nums">
        {t('demo.money.total', { total: formatMoney(total, lang), value: String(total) })}
      </Text>
    </Stack>
  );
}
