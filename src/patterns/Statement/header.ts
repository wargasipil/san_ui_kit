// The logic of StatementHeader's "..." menu (guidelines section 5,
// "Financial statements", rules 4 and 5): Excel, then closing the period
// while it is open, or reopening it once it is closed. An action shows only
// when the app gives it, so the app leaves out Reopen for everyone but the
// owner (Actions rule 6: what a role cannot use is hidden).

export type HeaderMenuEntry = 'excel' | 'close' | 'reopen';

export interface HeaderMenuOffer {
  excel: boolean;
  close: boolean;
  reopen: boolean;
}

// periodButtonText is the phone's one period button (rule 7): the kind and
// the period, "Tahunan · 2026", "Bulanan · Des 2026"; either alone when the
// other is not there, and `fallback` ("Period") when neither is.
export function periodButtonText(kindLabel: string | undefined, periodText: string | undefined, fallback: string) {
  return [kindLabel, periodText].filter(Boolean).join(' · ') || fallback;
}

// headerMenuEntries lists the "..." entries, in order, for a period that is
// closed (`final`) or open.
export function headerMenuEntries(final: boolean, offer: HeaderMenuOffer): HeaderMenuEntry[] {
  const out: HeaderMenuEntry[] = [];
  if (offer.excel) out.push('excel');
  if (!final && offer.close) out.push('close');
  if (final && offer.reopen) out.push('reopen');
  return out;
}
