import { addDays, addMonths, endOfMonth, startOfMonth, type Ymd } from './calendar';
import type { PickerTexts } from './texts';

// The quick choices of DateRangePicker (guidelines, section 6, "Dates and
// times", rule 5). An app may pass its own list: each choice has an id, a
// label (a kit text name or the app's own words) and the period it stands
// for, worked out from today. `range: null` is "Custom": it leaves the
// calendar to the user.

export interface RangePreset {
  id: string;
  // label is a kit text name (presetToday...) or the app's own text.
  label: PickerTexts | (string & {});
  range: ((today: Ymd) => [Ymd, Ymd]) | null;
}

export const defaultRangePresets: readonly RangePreset[] = [
  { id: 'today', label: 'presetToday', range: (t) => [t, t] },
  { id: 'yesterday', label: 'presetYesterday', range: (t) => [addDays(t, -1), addDays(t, -1)] },
  { id: 'last7', label: 'presetLast7', range: (t) => [addDays(t, -6), t] },
  { id: 'last30', label: 'presetLast30', range: (t) => [addDays(t, -29), t] },
  { id: 'thisMonth', label: 'presetThisMonth', range: (t) => [startOfMonth(t), t] },
  {
    id: 'lastMonth',
    label: 'presetLastMonth',
    range: (t) => [startOfMonth(addMonths(t, -1)), endOfMonth(addMonths(t, -1))],
  },
  { id: 'thisYear', label: 'presetThisYear', range: (t) => [{ year: t.year, month: 1, day: 1 }, t] },
  { id: 'custom', label: 'presetCustom', range: null },
];
