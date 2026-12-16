import { useT } from '@wargasipil/san-ui-kit';
import type { AnaKey } from '../messages';
import { type Period, shortRange } from '../period';

// usePeriodText is how the period reads on its button: "14 hari terakhir ·
// 1–14 Des"; a custom range reads "Rentang sendiri" (its days show in the
// range picker beside it). On phones (short) a quick choice is its name
// alone and a custom range its days ("2–9 Des").
export function usePeriodText(period: Period, short = false): string {
  const { t, lang } = useT<AnaKey>();
  const range = shortRange(period, lang);
  const name = t(`ana.quick.${period.quick}`);
  if (short) return period.quick === 'custom' ? range : name;
  return period.quick === 'custom' ? name : t('ana.periodText', { name, range });
}
