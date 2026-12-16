import { longDate, periodLabel, periodOf, Statement, type StatementModel, useT } from '@wargasipil/san-ui-kit';
import { useMemo } from 'react';
import type { DemoKey } from '../demoMessages';

// A stacked balance sheet from data: Statement.Model sums the subtotals and
// totals and adds the balance check under it.
export default function StatementBalance() {
  const { t, lang } = useT<DemoKey>();
  const year = periodOf('year', { year: 2026, month: 12, day: 31 });
  const before = periodOf('year', { year: 2025, month: 12, day: 31 });
  const model = useMemo<StatementModel>(
    () => ({
      columns: [
        { id: 'now', label: periodLabel(year, lang, true) },
        { id: 'before', label: periodLabel(before, lang, true) },
      ],
      check: { a: 'totalAssets', b: 'totalLe' },
      rows: [
        {
          kind: 'section',
          id: 'assets',
          label: t('demo.st.assets'),
          rows: [
            {
              kind: 'group',
              id: 'current',
              label: t('demo.st.current'),
              rows: [
                { kind: 'line', id: 'cash', label: t('demo.st.cash'), values: [184500000, 151200000] },
                { kind: 'line', id: 'stock', label: t('demo.st.stock'), values: [312000000, 288600000] },
              ],
            },
            { kind: 'total', id: 'totalAssets', label: t('demo.st.totalAssets'), sum: ['current'] },
          ],
        },
        {
          kind: 'section',
          id: 'le',
          label: t('demo.st.le'),
          rows: [
            { kind: 'line', id: 'payables', label: t('demo.st.payables'), values: [98200000, 104600000] },
            { kind: 'line', id: 'capital', label: t('demo.st.capital'), values: [250000000, 250000000] },
            { kind: 'line', id: 'retained', label: t('demo.st.retained'), values: [148300000, 85200000] },
            { kind: 'total', id: 'totalLe', label: t('demo.st.totalLe'), sum: ['payables', 'capital', 'retained'] },
          ],
        },
      ],
    }),
    [t, lang],
  );
  return (
    <Statement.Root w="full" columns={model.columns}>
      <Statement.Heading
        company={t('demo.st.company')}
        title={t('demo.st.balanceTitle')}
        period={t('statement.asOf', { date: longDate(year.end, lang) })}
      />
      <Statement.Model model={model} />
    </Statement.Root>
  );
}
