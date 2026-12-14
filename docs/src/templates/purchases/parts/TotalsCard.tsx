import { Flex, Stack, Text } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import type { ReactNode } from 'react';
import { type BuyOrder, dueOf, owedOf, paidOf, poTotal, today } from '../buying';
import type { PoKey } from '../messages';
import { lateDays } from '../status';
import { dayMonth, money } from '../words';

interface RowOptions {
  strong?: boolean;
  color?: string;
  testId?: string;
}

// row is one line of the card: the label left, the amount right.
function row(label: string, value: ReactNode, { strong, color, testId }: RowOptions = {}) {
  return (
    <Flex justify="space-between" align="baseline" gap="3" data-testid={testId}>
      <Text textStyle={strong ? 'md' : 'xs'} fontWeight={strong ? 'bold' : 'normal'} color={strong ? 'ink' : 'ink.muted'}>
        {label}
      </Text>
      <Text
        textStyle={strong ? 'md' : 'sm'}
        fontWeight={strong || color ? 'bold' : 'normal'}
        color={color}
        fontVariantNumeric="tabular-nums"
      >
        {value}
      </Text>
    </Flex>
  );
}

// TotalsCard is "Total & payment": the subtotal, the total, what was paid,
// what is owed now (while any) and the due day: red with how late once it
// has passed with something owed, "after the goods come" before any came.
export function TotalsCard({ o }: { o: BuyOrder }) {
  const { t, n, lang } = useT<PoKey>();
  const due = dueOf(o);
  const late = lateDays(o, due, today);
  const total = poTotal(o);
  const owed = owedOf(o);
  return (
    <Stack gap="2.5" data-testid="po-totals">
      {row(t('po.subtotal'), money(total, lang))}
      <Flex borderTopWidth="2px" borderColor="ink" pt="2" direction="column">
        {row(t('po.total'), money(total, lang), { strong: true })}
      </Flex>
      {row(t('po.paid'), money(paidOf(o), lang))}
      {owed > 0 && row(t('po.owed'), money(owed, lang), { testId: 'po-owed' })}
      {!o.cancelled &&
        row(
          t('po.due'),
          due ? (late > 0 ? n('po.dueLate', late, { date: dayMonth(due, lang) }) : dayMonth(due, lang)) : t('po.dueLater'),
          { color: late > 0 ? 'red.fg' : undefined, testId: 'po-due' },
        )}
    </Stack>
  );
}
