import { DataTable, useT } from '@wargasipil/san-ui-kit';
import { DownloadIcon } from 'lucide-react';
import { noFilter, type OrderFilter, payKinds, type Period, periods } from '../filter';
import type { OrdersKey } from '../messages';
import { type PayKind, payText, SheetChoices } from '../selling';

export interface PhoneFiltersProps {
  period: Period;
  onPeriod(p: Period): void;
  filter: OrderFilter;
  onFilter(f: OrderFilter): void;
  onExport(): void;
}

// PhoneFilters is the phone toolbar's one filter button and its sheet: the
// period and the payment (they apply at once), the sort, Export CSV. Its
// badge counts the payment filter and a period other than today.
export function PhoneFilters({ period, onPeriod, filter, onFilter, onExport }: PhoneFiltersProps) {
  const { t } = useT<OrdersKey>();
  const count = (period !== 'today' ? 1 : 0) + (filter.pay ? 1 : 0);
  return (
    <DataTable.FilterSheet
      count={count}
      onReset={() => {
        onPeriod('today');
        onFilter(noFilter);
      }}
      actions={[{ value: 'export', label: t('ord.export'), icon: <DownloadIcon />, onSelect: onExport }]}
    >
      <DataTable.FilterSheetSection title={t('ord.period')}>
        <SheetChoices
          options={periods.map((p) => ({ value: p, label: t(`ord.period.${p}`) }))}
          value={period}
          onChange={onPeriod}
          testId="sheet-period"
        />
      </DataTable.FilterSheetSection>
      <DataTable.FilterSheetSection title={t('ord.filterPay')}>
        <SheetChoices<PayKind | 'any'>
          options={[{ value: 'any', label: t('ord.filterAny') }, ...payKinds.map((p) => ({ value: p, label: payText(t, p) }))]}
          value={filter.pay ?? 'any'}
          onChange={(v) => onFilter({ pay: v === 'any' ? null : v })}
          testId="sheet-pay"
        />
      </DataTable.FilterSheetSection>
    </DataTable.FilterSheet>
  );
}
