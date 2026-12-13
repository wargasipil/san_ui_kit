import type { Lang } from '../../i18n/translate';
import type { Amounts } from './model';

// How a statement shows its numbers (guidelines section 5, "Financial
// statements", rules 1 to 3): negative amounts in brackets, grouped digits
// in the language's own way (Indonesian 1.032.400.000, English
// 1,032,400,000), the change in whole percent, and the balance check.

const locales: Record<Lang, string> = { id: 'id-ID', en: 'en-US' };

// EMPTY is shown for an amount that is not there.
export const EMPTY = '–';

// formatAmount: 1032400000 -> "1.032.400.000"; -12300000 -> "(12.300.000)";
// null -> "–". `decimals` shows that many digits after the decimal sign.
export function formatAmount(n: number | null | undefined, lang: Lang, decimals = 0): string {
  if (n === null || n === undefined || Number.isNaN(n)) return EMPTY;
  const text = new Intl.NumberFormat(locales[lang], {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(Math.abs(n));
  // A value that rounds to zero is not negative.
  const zero = Number(Math.abs(n).toFixed(decimals)) === 0;
  return n < 0 && !zero ? `(${text})` : text;
}

// compareLine is the phone's small line under an amount (rule 7): the
// previous period's column name and its amount, "2025: 921.800.000",
// "Nov 2026: (10.100.000)". The column name follows the period kind
// (periodLabel).
export function compareLine(column: string, n: number | null | undefined, lang: Lang): string {
  return `${column}: ${formatAmount(n, lang)}`;
}

export type ChangeDirection = 'up' | 'down' | 'flat';

export interface Change {
  // ratio is the change against the previous amount: 0.12 = 12% more.
  ratio: number;
  direction: ChangeDirection;
}

// changeOf compares an amount with the previous one, against the size of
// the previous one, so a cost that grows (-84 to -96) goes down and shows
// red. No previous amount, or a previous amount of 0, gives null.
export function changeOf(current: number | null | undefined, previous: number | null | undefined): Change | null {
  if (current == null || previous == null || previous === 0) return null;
  const ratio = (current - previous) / Math.abs(previous);
  const whole = Math.round(ratio * 100);
  return { ratio, direction: whole > 0 ? 'up' : whole < 0 ? 'down' : 'flat' };
}

// formatChange: 0.123 -> "12%", -0.218 -> "22%" (the arrow carries the sign).
export function formatChange(change: Change, lang: Lang): string {
  return `${new Intl.NumberFormat(locales[lang], { maximumFractionDigits: 0 }).format(Math.abs(Math.round(change.ratio * 100)))}%`;
}

export interface BalanceCheck {
  balanced: boolean;
  // differences is a minus b per column (0 when equal, null when a column
  // has no amounts).
  differences: (number | null)[];
}

// checkBalance compares two rows column by column (total assets against
// total liabilities and equity). Amounts within half a unit count as equal,
// so rounded cents do not break the check.
export function checkBalance(a: Amounts, b: Amounts): BalanceCheck {
  const n = Math.max(a.length, b.length);
  const differences: (number | null)[] = [];
  for (let i = 0; i < n; i++) {
    const x = a[i] ?? null;
    const y = b[i] ?? null;
    differences.push(x === null && y === null ? null : (x ?? 0) - (y ?? 0));
  }
  return { balanced: differences.every((d) => d === null || Math.abs(d) < 0.5), differences };
}
