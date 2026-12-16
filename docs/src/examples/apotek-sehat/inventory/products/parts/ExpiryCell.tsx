import { HStack } from '@chakra-ui/react';
import { formatShortDate, StatusBadge, useT, type Ymd } from '@wargasipil/san-ui-kit';
import { today } from '../data';
import { expiryBadge } from '../filter';
import type { ProdKey } from '../messages';

// ExpiryCell is the nearest batch's expiry date with a badge when it is
// close: red under a month (or gone), amber for one or two months, nothing
// from three months on; "—" when there is no batch.
export function ExpiryCell({ expiry }: { expiry: Ymd | null }) {
  const { t, lang } = useT<ProdKey>();
  if (!expiry) return <span>{t('prod.none')}</span>;
  const badge = expiryBadge(expiry, today);
  const label =
    badge === null
      ? ''
      : badge.kind === 'months'
        ? t('prod.exp.months', { n: badge.months })
        : t(badge.kind === 'expired' ? 'prod.exp.expired' : 'prod.exp.underMonth');
  return (
    <HStack as="span" gap="2">
      <span>{formatShortDate(expiry, lang)}</span>
      {badge && <StatusBadge status={badge.tone === 'red' ? 'failed' : 'warning'} size="sm" label={label} />}
    </HStack>
  );
}
