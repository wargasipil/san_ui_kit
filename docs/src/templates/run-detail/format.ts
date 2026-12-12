import { formatHm, formatShortDate, fromLocalDate, type Lang } from '@wargasipil/san-ui-kit';

// startedText shows a moment in the user's time zone: "13 Des 2026 · 08:15".
export function startedText(at: Date, lang: Lang): string {
  const { date, time } = fromLocalDate(at);
  return `${formatShortDate(date, lang)} · ${formatHm(time)}`;
}
