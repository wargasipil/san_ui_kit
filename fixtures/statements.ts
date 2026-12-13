import type { StatementModel } from '../src/patterns/Statement';

// Made-up statements of a small pharmacy for the Statement stories and tests
// (the numbers of the design mockups). The balance sheet balances: assets
// 545.300.000 = liabilities 103.362.000 + equity 441.938.000.

export const profitLoss: StatementModel = {
  columns: [
    { id: '2026', label: '2026' },
    { id: '2025', label: '2025' },
  ],
  change: true,
  rows: [
    {
      kind: 'group',
      id: 'revenue',
      label: 'Revenue',
      rows: [
        { kind: 'line', id: 'sales', label: 'Sales', values: [1032400000, 921800000] },
        { kind: 'line', id: 'returns', label: 'Sales returns', values: [-12300000, -10100000] },
      ],
    },
    { kind: 'subtotal', id: 'netRevenue', label: 'Net revenue', sum: ['revenue'] },
    { kind: 'line', id: 'cogs', label: 'Cost of goods sold', values: [-765075000, -689420000] },
    { kind: 'subtotal', id: 'gross', label: 'Gross profit', sum: ['netRevenue', 'cogs'] },
    {
      kind: 'group',
      id: 'expenses',
      label: 'Operating expenses',
      rows: [
        { kind: 'line', id: 'wages', label: 'Wages', values: [-96000000, -84000000] },
        { kind: 'line', id: 'rent', label: 'Rent', values: [-36000000, -36000000] },
        { kind: 'line', id: 'utilities', label: 'Electricity and water', values: [-14400000, -13200000] },
        { kind: 'line', id: 'depreciation', label: 'Depreciation', values: [-6000000, -6000000] },
        { kind: 'line', id: 'other', label: 'Other expenses', values: [-5200000, -4600000] },
        { kind: 'subtotal', id: 'totalExpenses', label: 'Total operating expenses', sum: ['expenses'] },
      ],
    },
    { kind: 'subtotal', id: 'operating', label: 'Operating profit', sum: ['gross', 'totalExpenses'] },
    { kind: 'line', id: 'otherIncome', label: 'Other income (expenses)', values: [120000, 40000] },
    { kind: 'subtotal', id: 'beforeTax', label: 'Profit before tax', sum: ['operating', 'otherIncome'] },
    { kind: 'line', id: 'tax', label: 'Final income tax 0.5% of turnover', values: [-5162000, -4609000] },
    { kind: 'total', id: 'net', label: 'Net profit', sum: ['beforeTax', 'tax'] },
  ],
};

export const balanceSheet: StatementModel = {
  columns: [
    { id: 'now', label: '31 Dec 2026' },
    { id: 'before', label: '31 Dec 2025' },
  ],
  check: { a: 'totalAssets', b: 'totalLe' },
  rows: [
    {
      kind: 'section',
      id: 'assets',
      label: 'Assets',
      rows: [
        {
          kind: 'group',
          id: 'current',
          label: 'Current assets',
          rows: [
            { kind: 'line', id: 'cash', label: 'Cash and bank', values: [184500000, 151200000] },
            { kind: 'line', id: 'receivables', label: 'Receivables', values: [12800000, 9400000] },
            { kind: 'line', id: 'stock', label: 'Medicine stock', values: [312000000, 288600000] },
            { kind: 'subtotal', id: 'totalCurrent', label: 'Total current assets', sum: ['current'] },
          ],
        },
        {
          kind: 'group',
          id: 'fixed',
          label: 'Fixed assets',
          rows: [
            { kind: 'line', id: 'equipment', label: 'Equipment and shelves', values: [60000000, 60000000] },
            { kind: 'line', id: 'accDep', label: 'Accumulated depreciation', values: [-24000000, -18000000] },
            { kind: 'subtotal', id: 'totalFixed', label: 'Total fixed assets', sum: ['fixed'] },
          ],
        },
        { kind: 'total', id: 'totalAssets', label: 'Total assets', sum: ['totalCurrent', 'totalFixed'] },
      ],
    },
    {
      kind: 'section',
      id: 'le',
      label: 'Liabilities and equity',
      rows: [
        {
          kind: 'group',
          id: 'liabilities',
          label: 'Liabilities',
          rows: [
            { kind: 'line', id: 'payables', label: 'Payables to suppliers', values: [98200000, 104600000] },
            { kind: 'line', id: 'taxDue', label: 'Tax payable', values: [5162000, 4609000] },
            { kind: 'subtotal', id: 'totalLiabilities', label: 'Total liabilities', sum: ['liabilities'] },
          ],
        },
        {
          kind: 'group',
          id: 'equity',
          label: 'Equity',
          rows: [
            { kind: 'line', id: 'capital', label: "Owner's capital", values: [250000000, 250000000] },
            { kind: 'line', id: 'retained', label: 'Retained earnings', values: [99555000, 58080000] },
            { kind: 'line', id: 'yearProfit', label: 'Profit of the year', values: [92383000, 73911000] },
            { kind: 'subtotal', id: 'totalEquity', label: 'Total equity', sum: ['equity'] },
          ],
        },
        { kind: 'total', id: 'totalLe', label: 'Total liabilities and equity', sum: ['totalLiabilities', 'totalEquity'] },
      ],
    },
  ],
};
