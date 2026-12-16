import type { I18n, StatementColumn, StatementModel, StatementPeriod } from '@wargasipil/san-ui-kit';
import { type Balances, balancesAt, type Flows, flowsOf, netProfit, openingDay, totalEquity } from './data';
import type { FinKey } from './messages';

type T = I18n<FinKey>['t'];

// One column of a statement: its period, the profit and loss of it, and the
// balances at its start and end.
export interface Column {
  column: StatementColumn;
  flows: Flows;
  start: Balances;
  end: Balances;
}

export function columnOf(id: string, label: string, period: StatementPeriod): Column {
  return { column: { id, label }, flows: flowsOf(period), start: balancesAt(openingDay(period)), end: balancesAt(period.end) };
}

const line = (id: string, label: string, values: number[]) => ({ kind: 'line' as const, id, label, values });

// The profit and loss (rule 2: with the change column).
export function profitModel(t: T, cols: Column[]): StatementModel {
  const v = (k: keyof Flows) => cols.map((c) => c.flows[k]);
  return {
    columns: cols.map((c) => c.column),
    change: cols.length > 1,
    rows: [
      {
        kind: 'group',
        id: 'revenue',
        label: t('fin.revenue'),
        rows: [line('sales', t('fin.sales'), v('sales')), line('returns', t('fin.returns'), v('returns'))],
      },
      { kind: 'subtotal', id: 'netRevenue', label: t('fin.netRevenue'), sum: ['revenue'] },
      line('cogs', t('fin.cogs'), v('cogs')),
      { kind: 'subtotal', id: 'gross', label: t('fin.gross'), sum: ['netRevenue', 'cogs'] },
      {
        kind: 'group',
        id: 'expenses',
        label: t('fin.expenses'),
        rows: [
          line('wages', t('fin.wages'), v('wages')),
          line('rent', t('fin.rent'), v('rent')),
          line('utilities', t('fin.utilities'), v('utilities')),
          line('depreciation', t('fin.depreciation'), v('depreciation')),
          line('other', t('fin.other'), v('other')),
        ],
      },
      { kind: 'subtotal', id: 'totalExpenses', label: t('fin.totalExpenses'), sum: ['expenses'] },
      { kind: 'subtotal', id: 'operating', label: t('fin.operating'), sum: ['gross', 'totalExpenses'] },
      line('otherIncome', t('fin.otherIncome'), v('otherIncome')),
      { kind: 'subtotal', id: 'beforeTax', label: t('fin.beforeTax'), sum: ['operating', 'otherIncome'] },
      line('tax', t('fin.tax'), v('tax')),
      { kind: 'total', id: 'net', label: t('fin.net'), sum: ['beforeTax', 'tax'] },
    ],
  };
}

// The stacked balance sheet (rule 3), as of each column's last day.
export function balanceModel(t: T, cols: Column[]): StatementModel {
  const v = (k: keyof Balances) => cols.map((c) => c.end[k]);
  return {
    columns: cols.map((c) => c.column),
    check: { a: 'totalAssets', b: 'totalLe' },
    rows: [
      {
        kind: 'section',
        id: 'assets',
        label: t('fin.assets'),
        rows: [
          {
            kind: 'group',
            id: 'current',
            label: t('fin.current'),
            rows: [
              line('cash', t('fin.cashBank'), v('cash')),
              line('receivables', t('fin.receivables'), v('receivables')),
              line('stock', t('fin.stock'), v('stock')),
              { kind: 'subtotal', id: 'totalCurrent', label: t('fin.totalCurrent'), sum: ['current'] },
            ],
          },
          {
            kind: 'group',
            id: 'fixed',
            label: t('fin.fixed'),
            rows: [
              line('equipment', t('fin.equipment'), v('equipment')),
              line('accDep', t('fin.accDep'), v('accDep')),
              { kind: 'subtotal', id: 'totalFixed', label: t('fin.totalFixed'), sum: ['fixed'] },
            ],
          },
          { kind: 'total', id: 'totalAssets', label: t('fin.totalAssets'), sum: ['totalCurrent', 'totalFixed'] },
        ],
      },
      {
        kind: 'section',
        id: 'le',
        label: t('fin.le'),
        rows: [
          {
            kind: 'group',
            id: 'liabilities',
            label: t('fin.liabilities'),
            rows: [
              line('payables', t('fin.payables'), v('payables')),
              line('taxDue', t('fin.taxDue'), v('taxDue')),
              { kind: 'subtotal', id: 'totalLiabilities', label: t('fin.totalLiabilities'), sum: ['liabilities'] },
            ],
          },
          {
            kind: 'group',
            id: 'equity',
            label: t('fin.equity'),
            rows: [
              line('capital', t('fin.capital'), v('capital')),
              line('retained', t('fin.retained'), v('retained')),
              line('yearProfit', t('fin.yearProfit'), v('yearProfit')),
              { kind: 'subtotal', id: 'totalEquity', label: t('fin.totalEquity'), sum: ['equity'] },
            ],
          },
          { kind: 'total', id: 'totalLe', label: t('fin.totalLe'), sum: ['totalLiabilities', 'totalEquity'] },
        ],
      },
    ],
  };
}

// The pieces of the cash flow of one column: operating, investing, and the
// owner's money as the part that makes the cash at the end match.
function cashParts(c: Column) {
  const profit = netProfit(c.flows);
  const depreciation = -c.flows.depreciation;
  const receivables = c.start.receivables - c.end.receivables;
  const stock = c.start.stock - c.end.stock;
  const payables = c.end.payables + c.end.taxDue - c.start.payables - c.start.taxDue;
  const equipment = c.start.equipment - c.end.equipment;
  const owner = c.end.cash - c.start.cash - (profit + depreciation + receivables + stock + payables) - equipment;
  return { profit, depreciation, receivables, stock, payables, equipment, owner, start: c.start.cash };
}

export function cashModel(t: T, cols: Column[]): StatementModel {
  const parts = cols.map(cashParts);
  const v = (k: keyof ReturnType<typeof cashParts>) => parts.map((p) => p[k]);
  return {
    columns: cols.map((c) => c.column),
    rows: [
      {
        kind: 'group',
        id: 'operatingCash',
        label: t('fin.operatingCash'),
        rows: [
          line('cfProfit', t('fin.cfProfit'), v('profit')),
          line('cfDepreciation', t('fin.cfDepreciation'), v('depreciation')),
          line('cfReceivables', t('fin.cfReceivables'), v('receivables')),
          line('cfStock', t('fin.cfStock'), v('stock')),
          line('cfPayables', t('fin.cfPayables'), v('payables')),
          { kind: 'subtotal', id: 'cfOperating', label: t('fin.cfOperating'), sum: ['operatingCash'] },
        ],
      },
      {
        kind: 'group',
        id: 'investing',
        label: t('fin.investing'),
        rows: [
          line('cfEquipment', t('fin.cfEquipment'), v('equipment')),
          { kind: 'subtotal', id: 'cfInvesting', label: t('fin.cfInvesting'), sum: ['investing'] },
        ],
      },
      {
        kind: 'group',
        id: 'financing',
        label: t('fin.financing'),
        rows: [
          line('cfOwner', t('fin.cfOwner'), v('owner')),
          { kind: 'subtotal', id: 'cfFinancing', label: t('fin.cfFinancing'), sum: ['financing'] },
        ],
      },
      { kind: 'subtotal', id: 'cfChange', label: t('fin.cfChange'), sum: ['cfOperating', 'cfInvesting', 'cfFinancing'] },
      line('cfStart', t('fin.cfStart'), v('start')),
      { kind: 'total', id: 'cfEnd', label: t('fin.cfEnd'), sum: ['cfChange', 'cfStart'] },
    ],
  };
}

export function equityModel(t: T, cols: Column[]): StatementModel {
  const parts = cols.map((c) => {
    const profit = netProfit(c.flows);
    const owner = cashParts(c).owner;
    const start = totalEquity(c.start);
    return { start, profit, owner, other: totalEquity(c.end) - start - profit - owner };
  });
  const v = (k: keyof (typeof parts)[number]) => parts.map((p) => p[k]);
  return {
    columns: cols.map((c) => c.column),
    rows: [
      line('eqStart', t('fin.eqStart'), v('start')),
      line('eqProfit', t('fin.eqProfit'), v('profit')),
      line('eqOwner', t('fin.eqOwner'), v('owner')),
      line('eqOther', t('fin.eqOther'), v('other')),
      { kind: 'total', id: 'eqEnd', label: t('fin.eqEnd'), sum: ['eqStart', 'eqProfit', 'eqOwner', 'eqOther'] },
    ],
  };
}
