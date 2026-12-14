import { StatusBadge, useT, type Ymd } from '@wargasipil/san-ui-kit';
import { expiryOf, monthsLeft } from '../data';
import type { StkKey } from '../messages';

// ExpiryBadge marks a batch near its end: red "Expired" and "< 1 mo", amber
// "2 mo" within three months; nothing for the rest.
export function ExpiryBadge({ expiry }: { expiry: Ymd }) {
  const { t } = useT<StkKey>();
  const e = expiryOf(expiry);
  if (e === 'ok') return null;
  if (e === 'soon') return <StatusBadge status="warning" size="sm" label={t('stk.exp.months', { n: monthsLeft(expiry) })} />;
  return <StatusBadge status="failed" size="sm" label={e === 'expired' ? t('stk.exp.expired') : t('stk.exp.month')} />;
}
