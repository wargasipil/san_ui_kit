import { chakra, Stack } from '@chakra-ui/react';
import { formatMoney, useT } from '@wargasipil/san-ui-kit';
import type { CustomerRow } from '../ledger';
import type { CustKey } from '../messages';

// AttentionCell says what needs attention about a customer: money owed
// (amber, first) and active prescriptions (muted); a dash when nothing.
export function AttentionCell({ row }: { row: CustomerRow }) {
  const { t, lang } = useT<CustKey>();
  if (row.owed === 0 && row.activeRx === 0) {
    return <chakra.span color="ink.muted">{t('cust.none')}</chakra.span>;
  }
  return (
    <Stack as="span" gap="0" textStyle="sm">
      {row.owed > 0 && (
        <chakra.span color="orange.fg" fontWeight="semibold" whiteSpace="nowrap">
          {t('cust.owed', { amount: formatMoney(row.owed, lang) })}
        </chakra.span>
      )}
      {row.activeRx > 0 && (
        <chakra.span color="ink.muted" whiteSpace="nowrap">
          {t('cust.activeRx', { n: row.activeRx })}
        </chakra.span>
      )}
    </Stack>
  );
}
