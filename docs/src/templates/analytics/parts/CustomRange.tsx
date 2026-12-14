import { DateRangePicker, fromIsoDate, toDateValue, useT } from '@wargasipil/san-ui-kit';
import { firstDay, today } from '../data';
import type { AnaKey } from '../messages';
import { customPeriod, type Period } from '../period';

export interface CustomRangeProps {
  period: Period;
  onPeriod(p: Period): void;
  // open opens its calendar at once (Custom range was just chosen).
  open?: boolean;
  onOpenChange?(open: boolean): void;
  w?: string;
}

// CustomRange is the kit's DateRangePicker for a range of the user's own,
// between the first day with data and today. Applying a range makes it the
// period.
export function CustomRange({ period, onPeriod, open, onOpenChange, w }: CustomRangeProps) {
  const { t } = useT<AnaKey>();
  return (
    <DateRangePicker
      label={t('ana.customPick')}
      value={[toDateValue(period.start), toDateValue(period.end)]}
      onValueChange={({ iso }) => {
        if (!iso) return;
        const [a, b] = iso.map(fromIsoDate);
        if (a && b) onPeriod(customPeriod(a, b));
      }}
      min={toDateValue(firstDay)}
      max={toDateValue(today)}
      presets={[]}
      defaultOpen={open}
      onOpenChange={({ open: o }) => onOpenChange?.(o)}
      css={w ? { width: w } : undefined}
      data-testid="custom-range"
    />
  );
}
