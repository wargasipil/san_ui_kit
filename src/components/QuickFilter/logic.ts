import type { Lang } from '../../i18n/translate';

// The pure logic of QuickFilter: the count text of a chip and the chip an
// arrow key moves to.

export interface QuickFilterItem {
  // value is what onValueChange gives back ('active', 'all').
  value: string;
  label: string;
  // count is the number of records with this state; no number when left out.
  count?: number;
  // tone 'action' shows the count amber: the records there need work.
  tone?: 'plain' | 'action';
}

// quickCountText is a chip's count in the user's language ("1.284" in
// Indonesian, "1,284" in English); '' without a count.
export function quickCountText(count: number | undefined, lang: Lang): string {
  if (count === undefined || !Number.isFinite(count)) return '';
  // Grouped by three as MoneyInput does (a component may not import another).
  const sep = lang === 'id' ? '.' : ',';
  return String(Math.max(0, Math.floor(count))).replace(/\B(?=(\d{3})+(?!\d))/g, sep);
}

// quickButtonName is the accessible name of the phone's status button: the
// group, the current item and its count ("Status: Needs action, 5"). The
// button's visible text (label and count) stays inside it.
export function quickButtonName(group: string, item: QuickFilterItem | undefined, count: string): string {
  if (!item) return group;
  return `${group}: ${item.label}${count ? `, ${count}` : ''}`;
}

// quickMove is the value an arrow key (or Home / End) selects from current:
// left and up go back, right and down go on, both wrap around; any other key
// gives null. It follows the radio group pattern: the arrow selects.
export function quickMove(values: readonly string[], current: string | undefined, key: string): string | null {
  if (values.length === 0) return null;
  const at = Math.max(0, values.indexOf(current ?? ''));
  switch (key) {
    case 'ArrowRight':
    case 'ArrowDown':
      return values[(at + 1) % values.length];
    case 'ArrowLeft':
    case 'ArrowUp':
      return values[(at - 1 + values.length) % values.length];
    case 'Home':
      return values[0];
    case 'End':
      return values[values.length - 1];
    default:
      return null;
  }
}
