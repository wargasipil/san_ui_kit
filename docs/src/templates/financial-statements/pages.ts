import type { I18n, StatementModel } from '@wargasipil/san-ui-kit';
import type { FinKey } from './messages';
import { balanceModel, cashModel, type Column, equityModel, profitModel } from './models';

// The four statement pages under "Reports" in the sidebar (Detail pages rule
// 10: separate pages of the same kind are a submenu, each full width). The
// ids are the menu values of the shop's menu (shared/shopMenu.tsx).
export const pageIds = ['balance', 'profit', 'cash', 'equity'] as const;
export type PageId = (typeof pageIds)[number];

export interface PageInfo {
  title: FinKey;
  description: FinKey;
  heading: FinKey;
  // asOf: the balance sheet shows the period's last day, not the period.
  asOf: boolean;
  model(t: I18n<FinKey>['t'], cols: Column[]): StatementModel;
}

export const pageInfo: Record<PageId, PageInfo> = {
  balance: {
    title: 'fin.balance.title',
    description: 'fin.balance.description',
    heading: 'fin.balance.heading',
    asOf: true,
    model: balanceModel,
  },
  profit: {
    title: 'fin.profit.title',
    description: 'fin.profit.description',
    heading: 'fin.profit.heading',
    asOf: false,
    model: profitModel,
  },
  cash: {
    title: 'fin.cash.title',
    description: 'fin.cash.description',
    heading: 'fin.cash.heading',
    asOf: false,
    model: cashModel,
  },
  equity: {
    title: 'fin.equity.title',
    description: 'fin.equity.description',
    heading: 'fin.equity.heading',
    asOf: false,
    model: equityModel,
  },
};

export const isPage = (value: string): value is PageId => (pageIds as readonly string[]).includes(value);
