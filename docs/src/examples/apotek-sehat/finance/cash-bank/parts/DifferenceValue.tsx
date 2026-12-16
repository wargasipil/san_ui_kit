import { chakra } from '@chakra-ui/react';
import { formatMoney, icons, useT } from '@wargasipil/san-ui-kit';
import type { CashKey } from '../messages';

// DifferenceValue is the result of a check: "−15.000" in red while the two
// balances differ, a green "Matches" with a check mark when they agree.
export function DifferenceValue({ value }: { value: number | null }) {
  const { t, lang } = useT<CashKey>();
  if (value === null) return <chakra.span color="ink.muted">–</chakra.span>;
  if (value === 0) {
    return (
      <chakra.span display="inline-flex" alignItems="center" gap="1.5" color="green.fg" data-testid="difference-match">
        <icons.passed aria-hidden size={18} />
        {t('cash.rec.match')}
      </chakra.span>
    );
  }
  return (
    <chakra.span color="red.fg" data-testid="difference-value">
      {formatMoney(value, lang, { sign: true, currency: '' })}
    </chakra.span>
  );
}
