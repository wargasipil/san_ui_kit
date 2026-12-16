import { longDate, notify, Statement, type StatementModel, useT } from '@wargasipil/san-ui-kit';
import { shopName, today } from '../data';
import type { FinKey } from '../messages';

interface StatementCardProps {
  model: StatementModel;
  heading: string;
  period: string;
  final: boolean;
  // print shows the paper copy (letterhead, signatures, Draft / Final).
  print: boolean;
}

// StatementCard is the statement of the page, full width: on screen the
// card (one column on phones), or its paper copy.
// An amount opens the journal lines behind it.
export function StatementCard({ model, heading, period, final, print }: StatementCardProps) {
  const { t, lang } = useT<FinKey>();
  const statement = (
    <Statement.Root columns={model.columns} change={model.change}>
      <Statement.Heading company={shopName} title={heading} period={period} />
      <Statement.Model
        model={model}
        onOpen={({ label, column }) => notify(t('fin.toast.open', { label, column: column.label }), 'info')}
      />
    </Statement.Root>
  );
  if (!print) return statement;
  return (
    <Statement.Print
      company={{ name: shopName, address: t('fin.address'), taxId: '01.234.567.8-901.000' }}
      final={final}
      signers={[
        { name: t('fin.signer1'), title: t('fin.signer1Title') },
        { name: t('fin.signer2'), title: t('fin.signer2Title') },
      ]}
      printedAt={longDate(today, lang)}
    >
      {statement}
    </Statement.Print>
  );
}
