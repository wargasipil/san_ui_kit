import { dateNames, formatShortDate, type I18n, type Lang, type Ymd } from '@wargasipil/san-ui-kit';
import { dayOf } from './ledger';
import type { CustKey } from './messages';

// How the customer pages word dates, times and the allergy warning.

export const dayMonth = (d: Ymd, lang: Lang) => `${d.day} ${dateNames[lang].months[d.month - 1]}`;
export const dateText = (d: Ymd, lang: Lang) => formatShortDate(d, lang);

// monthYear is "Mar 2025" (the month a customer was added).
export const monthYear = (d: Ymd, lang: Lang) => `${dateNames[lang].months[d.month - 1]} ${d.year}`;

// timeText is a receipt's day and time: "6 Dec 2026 · 10:42".
export const timeText = (at: string, lang: Lang) => `${formatShortDate(dayOf(at), lang)} · ${at.slice(11, 16)}`;

// initialsOf is the picture's text: the first letters of the first two words ("LP").
export function initialsOf(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
}

// allergyOf finds an allergy in a customer's note ("Alergi penisilin",
// "allergic to aspirin"): the phrase up to the next comma or full stop, or
// null when the note names none.
export function allergyOf(note: string): string | null {
  const hit = /\b(alergi|allerg(?:y|ic))\b[^.,;\n]*/i.exec(note);
  return hit ? hit[0].trim() : null;
}

// Allergies the warning can name the medicine group for: an app keeps such a
// list with its medicines.
const groups: [RegExp, CustKey][] = [
  [/penisilin|penicillin|amoxicillin|amoksisilin/i, 'cust.warn.groupAntibiotic'],
  [/sulfa/i, 'cust.warn.groupSulfa'],
  [/aspirin|nsaid|ibuprofen/i, 'cust.warn.groupPainkiller'],
];

// allergyWarning is the red bar's text: the allergy and what to check before
// selling ("Alergi penisilin: periksa sebelum menjual antibiotik").
export function allergyWarning(allergy: string, t: I18n<CustKey>['t']): string {
  const group = groups.find(([re]) => re.test(allergy))?.[1] ?? 'cust.warn.groupAny';
  return t('cust.warn.allergy', { allergy, group: t(group) });
}
