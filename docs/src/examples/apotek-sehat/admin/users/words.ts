import {
  dateNames,
  daysBetween,
  formatMoney,
  formatShortDate,
  fromIsoDate,
  type I18n,
  type Lang,
} from '@wargasipil/san-ui-kit';
import type { Activity } from './activity';
import { today, type User } from './data';
import type { UserKey } from './messages';

// How the user pages word names, times and actions.

type T = I18n<UserKey>['t'];

// initialsOf is the picture's text: the first letters of the first two
// words of the name, skipping a title such as "apt." ("apt. Sari Wijayanti" -> "SW").
export function initialsOf(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter((w) => w !== '' && !w.endsWith('.'))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
}

// firstName is how the access tab names the person ("Tika").
export const firstName = (name: string) => name.split(/\s+/).find((w) => w !== '' && !w.endsWith('.')) ?? name;

const dayOf = (at: string) => fromIsoDate(at.slice(0, 10))!;

// timeText is a day and time: "13 Dec 2026 · 09:41".
export const timeText = (at: string, lang: Lang) => `${formatShortDate(dayOf(at), lang)} · ${at.slice(11, 16)}`;

// seenText is a recent time in a list: "13 Dec 09:41" within the last week,
// else the day only ("2 Oct 2026").
export function seenText(at: string, lang: Lang): string {
  const d = dayOf(at);
  return daysBetween(d, today) > 7 ? formatShortDate(d, lang) : `${d.day} ${dateNames[lang].months[d.month - 1]} ${at.slice(11, 16)}`;
}

// lastSeenKey sorts the Last sign-in column: online people first, then the
// latest sign-in; never signed in last.
export const lastSeenKey = (u: User) => (u.online ? Number.MAX_SAFE_INTEGER : Number((u.lastSignIn ?? '0').replace(/\D/g, '')));

// activityDetail is the Detail column of an action: the receipt and its
// amount, the discount, the order and its supplier, the price change.
export function activityDetail(a: Activity, t: T, lang: Lang): string {
  const money = (n = 0) => formatMoney(n, lang);
  switch (a.kind) {
    case 'signIn':
      return a.name ?? '';
    case 'sale':
      return t('user.act.saleDetail', { ref: a.ref ?? '', amount: money(a.amount) });
    case 'discount':
      return t('user.act.discountDetail', { ref: a.ref ?? '', pct: a.pct ?? 0 });
    case 'receive':
      return t('user.act.receiveDetail', { ref: a.ref ?? '', supplier: a.name ?? '' });
    case 'priceChange':
      return t('user.act.priceDetail', { name: a.name ?? '', from: money(a.from), to: money(a.to) });
    case 'report': {
      const [year, month] = (a.ref ?? '').split('-').map(Number);
      return t('user.act.reportDetail', { month: `${dateNames[lang].monthsLong[month - 1]} ${year}` });
    }
  }
}
