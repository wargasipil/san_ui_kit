import type { Lang } from '../i18n/translate';
import { formatShortDate } from './format';
import { dateNames } from './names';
import type { DateProblem } from './parse';
import type { PickerTexts } from './texts';

// problemText turns a parse or limit problem into the sentence under the
// field: why the typed value cannot be used ("June only has 30 days",
// "Juni hanya sampai tanggal 30"). `kind` picks the hint for text that is not
// readable at all. `text` is the picker's useTexts().text.

export type PickerKind = 'date' | 'time' | 'dateTime' | 'range';

type TextFn = (name: PickerTexts, vars?: Record<string, string | number>) => string;

const formatHint: Record<PickerKind, PickerTexts> = {
  date: 'errorFormat',
  time: 'errorTimeFormat',
  dateTime: 'errorDateTimeFormat',
  range: 'errorRangeFormat',
};

const two = (n: number) => String(n).padStart(2, '0');

export function problemText(problem: DateProblem, kind: PickerKind, lang: Lang, text: TextFn): string {
  switch (problem.code) {
    case 'format':
      return text(formatHint[kind]);
    case 'month':
      return text('errorMonth', { month: problem.month });
    case 'day':
      return text('errorDay', { month: dateNames[lang].monthsLong[problem.month - 1], n: problem.max });
    case 'hour':
      return text('errorHour', { hour: problem.hour });
    case 'minute':
      return text('errorMinute', { minute: two(problem.minute) });
    case 'needTime':
      return text('errorNeedTime');
    case 'blocked':
      return text('errorBlocked', { date: formatShortDate(problem.date, lang) });
    case 'before':
      return text('errorBefore', { date: formatShortDate(problem.limit, lang) });
    case 'after':
      return text('errorAfter', { date: formatShortDate(problem.limit, lang) });
    case 'timeBefore':
      return text('errorBefore', { date: problem.limit });
    case 'timeAfter':
      return text('errorAfter', { date: problem.limit });
  }
}
