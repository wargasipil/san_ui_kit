import { longDate, notify, Statement, useT } from '@wargasipil/san-ui-kit';
import type { DemoKey } from '../demoMessages';

// A short profit and loss built from the parts: a foldable group, accounts
// whose amounts open their transactions, subtotals and the final total.
export default function StatementBasic() {
  const { t, lang } = useT<DemoKey>();
  const open = ({ label, column }: { label: string; column: { label: string } }) =>
    notify(t('demo.st.opened', { label, column: column.label }), 'info');
  return (
    <Statement.Root
      w="full"
      columns={[
        { id: '2026', label: '2026' },
        { id: '2025', label: '2025' },
      ]}
      change
    >
      <Statement.Heading
        company={t('demo.st.company')}
        title={t('demo.st.profitTitle')}
        period={t('statement.for.year', { date: longDate({ year: 2026, month: 12, day: 31 }, lang) })}
      />
      <Statement.Columns>
        <Statement.Group id="revenue" label={t('demo.st.revenue')} values={[1020100000, 911700000]}>
          <Statement.Line label={t('demo.st.sales')} values={[1032400000, 921800000]} onOpen={open} />
          <Statement.Line label={t('demo.st.returns')} values={[-12300000, -10100000]} onOpen={open} />
        </Statement.Group>
        <Statement.Subtotal label={t('demo.st.netRevenue')} values={[1020100000, 911700000]} />
        <Statement.Line label={t('demo.st.cogs')} values={[-765075000, -689420000]} onOpen={open} />
        <Statement.Total label={t('demo.st.gross')} values={[255025000, 222280000]} />
      </Statement.Columns>
    </Statement.Root>
  );
}
