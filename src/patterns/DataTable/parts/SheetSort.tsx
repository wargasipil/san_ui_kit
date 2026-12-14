import { icons } from '../../../icons';
import type { Texts } from '../../../i18n/context';
import { sortOptions, useDataTable } from '../context';
import type { filterSheetTexts } from '../texts';
import { FilterSheetSection } from './FilterSheetSection';
import { SheetChoice } from './SheetChoice';

// SheetSort is the Sort section of DataTable.FilterSheet, built from the
// table's sortable columns: one row per column (a check on the current one)
// and, once sorted, the order (Ascending | Descending). It uses the table's
// own sort state, so the cards re-sort as the user taps.
export function SheetSort({ texts }: { texts: Texts<keyof typeof filterSheetTexts> }) {
  const t = useDataTable();
  const options = sortOptions(t.columns, t.sort);
  if (options.length === 0) return null;
  const active = options.find((o) => o.active);
  return (
    <FilterSheetSection title={texts.text('sort')} data-testid="sheet-sort">
      <SheetChoice
        label={texts.text('sortMenu')}
        options={options.map((o) => ({ value: o.key, label: o.label }))}
        value={active?.key}
        onChange={(key) => {
          if (key !== active?.key) t.toggleSort(key);
        }}
        testIdPrefix="sheet-sort"
      />
      {active && (
        <SheetChoice
          look="segment"
          label={texts.text('sortOrder')}
          options={[
            { value: 'asc', label: texts.text('ascending'), icon: <icons.sortAsc aria-hidden /> },
            { value: 'desc', label: texts.text('descending'), icon: <icons.sortDesc aria-hidden /> },
          ]}
          value={active.desc ? 'desc' : 'asc'}
          onChange={(dir) => {
            if ((dir === 'desc') !== active.desc) t.toggleSort(active.key);
          }}
          testIdPrefix="sheet-order"
        />
      )}
    </FilterSheetSection>
  );
}
