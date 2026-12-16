import { chakra, Stack } from '@chakra-ui/react';
import { formatMoney, useT } from '@wargasipil/san-ui-kit';
import type { Debt } from '../ledger';
import type { SupKey } from '../messages';
import { debtColor, dueLine } from '../words';

// DebtCell is what the shop owes a supplier (right aligned): the amount, red
// when a bill is past due and amber when one is due soon, with a line under
// it saying how late or when; a dash when nothing is owed.
export function DebtCell({ debt, align = 'end' }: { debt: Debt; align?: 'start' | 'end' }) {
  const i18n = useT<SupKey>();
  if (debt.amount === 0) {
    return (
      <chakra.span color="ink.muted" aria-label={i18n.t('sup.none')}>
        {i18n.t('sup.none')}
      </chakra.span>
    );
  }
  return (
    <Stack as="span" gap="0" align={align === 'end' ? 'flex-end' : 'flex-start'} fontVariantNumeric="tabular-nums">
      <chakra.span fontWeight="bold" color={debtColor(debt.state)} whiteSpace="nowrap">
        {formatMoney(debt.amount, i18n.lang)}
      </chakra.span>
      <chakra.span textStyle="xs" color="ink.muted" whiteSpace="nowrap">
        {dueLine(debt, i18n)}
      </chakra.span>
    </Stack>
  );
}
