import type { Lang } from '../../i18n/translate';

// The logic of MoneyInput: reading an amount from what was typed, showing it
// with the language's thousands separator, and keeping the caret next to the
// same digit while the field reformats itself as the user types. Amounts are
// whole numbers (Rupiah has no cents in daily use); no React here, so it is
// unit-tested directly.

// MINUS is the sign shown before a negative amount (U+2212, read "minus").
export const MINUS = '\u2212';

// The longest amount, in digits, that still fits a JavaScript number exactly.
export const MAX_MONEY_DIGITS = 15;

// thousandsSeparator: "." in Indonesian (12.000.000), "," in English (12,000,000).
export function thousandsSeparator(lang: Lang): string {
  return lang === 'id' ? '.' : ',';
}

// groupDigits puts the separator between every three digits: "12000" -> "12.000".
export function groupDigits(digits: string, separator: string): string {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, separator);
}

export interface FormatMoneyOptions {
  // currency goes before the number ("Rp 12.000"); '' leaves it out. Default "Rp".
  currency?: string;
  // sign shows "+" before a positive amount (money in), as "−" shows before a negative one.
  sign?: boolean;
}

// formatMoney shows an amount: "Rp 12.000.000" (id), "Rp 12,000,000" (en),
// "−Rp 15.000", "+3.715.000" with { currency: '', sign: true }. It rounds to
// a whole number.
export function formatMoney(value: number, lang: Lang, { currency = 'Rp', sign = false }: FormatMoneyOptions = {}): string {
  const n = Math.round(value);
  const digits = groupDigits(String(Math.abs(n)), thousandsSeparator(lang));
  const lead = n < 0 ? MINUS : sign && n > 0 ? '+' : '';
  return `${lead}${currency ? `${currency} ` : ''}${digits}`;
}

const isMinus = (c: string) => c === '-' || c === MINUS;

// parseMoney reads a typed amount: every digit counts, separators and spaces
// do not ("12.000.000", "12,000,000" and "12 000 000" are all 12000000). A
// minus at the start makes it negative when allowNegative is set. Nothing
// typed (or no digit) is null.
export function parseMoney(text: string, allowNegative = false): number | null {
  const digits = text.replace(/\D/g, '').slice(0, MAX_MONEY_DIGITS);
  if (digits === '') return null;
  const n = Number(digits);
  return allowNegative && isMinus(text.trimStart().charAt(0)) && n !== 0 ? -n : n;
}

// moneyText is how the field shows a value: grouped digits, no currency
// (the field shows "Rp" beside it). null is an empty field.
export function moneyText(value: number | null | undefined, lang: Lang): string {
  if (value == null || Number.isNaN(value)) return '';
  const n = Math.round(value);
  return `${n < 0 ? '-' : ''}${groupDigits(String(Math.abs(n)), thousandsSeparator(lang))}`;
}

export interface ReformatOptions {
  allowNegative?: boolean;
  // previous is the field's text before this change, and inputType the
  // change's InputEvent.inputType: together they tell a Backspace or Delete
  // that removed only a separator, which then removes the digit beside it.
  previous?: string;
  inputType?: string;
}

export interface Reformatted {
  text: string;
  caret: number;
  value: number | null;
}

const countDigits = (s: string) => s.replace(/\D/g, '').length;

// reformatMoney turns what the user just typed into the field's new text
// and caret: the digits regrouped ("120000" -> "120.000"), leading zeros
// dropped, at most 15 digits, and the caret kept after the same digit it
// followed in what was typed.
export function reformatMoney(text: string, caret: number, lang: Lang, options: ReformatOptions = {}): Reformatted {
  const { allowNegative = false, previous, inputType } = options;
  let raw = text;
  let at = Math.max(0, Math.min(caret, raw.length));

  // Backspace or Delete over a separator: take the digit beside it as well.
  if (previous !== undefined && previous.length === raw.length + 1 && countDigits(previous) === countDigits(raw)) {
    if (inputType === 'deleteContentBackward') {
      const i = digitIndexBefore(raw, at);
      if (i >= 0) {
        raw = raw.slice(0, i) + raw.slice(i + 1);
        at = i;
      }
    } else if (inputType === 'deleteContentForward') {
      const i = digitIndexFrom(raw, at);
      if (i >= 0) raw = raw.slice(0, i) + raw.slice(i + 1);
    }
  }

  const negative = allowNegative && isMinus(raw.trimStart().charAt(0));
  let before = countDigits(raw.slice(0, at));
  let digits = raw.replace(/\D/g, '');
  const zeros = /^0+(?=\d)/.exec(digits)?.[0].length ?? 0;
  digits = digits.slice(zeros);
  before = Math.max(0, before - zeros);
  if (digits.length > MAX_MONEY_DIGITS) {
    digits = digits.slice(0, MAX_MONEY_DIGITS);
    before = Math.min(before, MAX_MONEY_DIGITS);
  }

  const lead = negative ? '-' : '';
  const out = lead + groupDigits(digits, thousandsSeparator(lang));
  return { text: out, caret: caretAfterDigits(out, before, lead.length), value: parseMoney(out, allowNegative) };
}

function digitIndexBefore(s: string, at: number): number {
  for (let i = at - 1; i >= 0; i--) if (/\d/.test(s[i])) return i;
  return -1;
}

function digitIndexFrom(s: string, at: number): number {
  for (let i = at; i < s.length; i++) if (/\d/.test(s[i])) return i;
  return -1;
}

// caretAfterDigits is the position just after the n-th digit of text (after
// the sign when n is 0).
export function caretAfterDigits(text: string, n: number, start = 0): number {
  if (n <= 0) return start;
  let seen = 0;
  for (let i = 0; i < text.length; i++) {
    if (/\d/.test(text[i])) {
      seen++;
      if (seen === n) return i + 1;
    }
  }
  return text.length;
}
