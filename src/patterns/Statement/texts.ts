import type { Translations } from '../../i18n/context';
import type { KitKey } from '../../i18n/translate';

// statementTexts maps each text of Statement and StatementHeader to its kit
// text key.
export const statementTexts = {
  inRupiah: 'statement.inRupiah',
  account: 'statement.account',
  change: 'statement.change',
  up: 'statement.up',
  down: 'statement.down',
  flat: 'statement.flat',
  transactions: 'statement.transactions',
  scroll: 'statement.scroll',
  balanced: 'statement.balanced',
  unbalanced: 'statement.unbalanced',
  draft: 'statement.draft',
  final: 'statement.final',
  finalHint: 'statement.finalHint',
  page: 'statement.page',
  pageOf: 'statement.pageOf',
  taxId: 'statement.taxId',
  preparedBy: 'statement.preparedBy',
  approvedBy: 'statement.approvedBy',
  printed: 'statement.printed',
  compare: 'statement.compare',
  compareWith: 'statement.compareWith',
  downloadPdf: 'statement.downloadPdf',
  downloadExcel: 'statement.downloadExcel',
  more: 'statement.more',
  closePeriod: 'statement.closePeriod',
  reopen: 'statement.reopen',
  reopenTitle: 'statement.reopenTitle',
  reopenText: 'statement.reopenText',
  reopenConfirm: 'statement.reopenConfirm',
  period: 'statement.period',
  chooseDay: 'statement.chooseDay',
  periodDone: 'statement.periodDone',
  close: 'statement.close',
  kindDay: 'statement.kind.day',
  kindWeek: 'statement.kind.week',
  kindMonth: 'statement.kind.month',
  kindYear: 'statement.kind.year',
  forDay: 'statement.for.day',
  forWeek: 'statement.for.week',
  forMonth: 'statement.for.month',
  forYear: 'statement.for.year',
  asOf: 'statement.asOf',
} as const satisfies Record<string, KitKey>;

export type StatementTextName = keyof typeof statementTexts;
export type StatementTranslations = Translations<StatementTextName>;
