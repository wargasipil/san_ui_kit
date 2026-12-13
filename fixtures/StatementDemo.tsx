import { Box } from '@chakra-ui/react';
import {
  AppShell,
  type PeriodKind,
  periodLabel,
  periodLine,
  periodOf,
  previousPeriod,
  Statement,
  StatementHeader,
  type StatementModel,
  type StatementModelOpenDetails,
  statementTexts,
  useStatementActions,
  useTexts,
} from '@wargasipil/san-ui-kit';
import { type ReactNode, useState } from 'react';
import { balanceSheet, profitLoss } from './statements';

export interface StatementDemoProps {
  statement?: 'profit' | 'balance';
  final?: boolean;
  // owner shows Reopen in the "..." menu once the period is closed.
  owner?: boolean;
  print?: boolean;
  // compare is the compare switch's first state.
  compare?: boolean;
  // shell puts the page in an AppShell: on phones Download PDF and "..."
  // move to its top bar (AppShell.PageActions phoneOnly).
  shell?: boolean;
  onOpen?(details: StatementModelOpenDetails): void;
  onKindChange?(details: { kind: PeriodKind }): void;
  onDownloadPdf?(): void;
  onDownloadExcel?(): void;
  onClosePeriod?(): void;
  onReopen?(): void;
}

// StatementDemo is a statement page for the stories: the header with the
// period kinds and the compare switch, then the profit and loss or the
// balance sheet (fixtures/statements.ts), or its paper copy.
export function StatementDemo({
  statement = 'profit',
  final = false,
  owner = true,
  print = false,
  compare: firstCompare = true,
  shell = false,
  onOpen,
  onKindChange,
  onDownloadPdf = () => {},
  onDownloadExcel = () => {},
  onClosePeriod = () => {},
  onReopen = () => {},
}: StatementDemoProps) {
  const texts = useTexts(statementTexts);
  const [kind, setKind] = useState<PeriodKind>('year');
  const [compare, setCompare] = useState(firstCompare);
  const balance = statement === 'balance';
  const base: StatementModel = balance ? balanceSheet : profitLoss;
  const period = periodOf(kind, { year: 2026, month: 12, day: 31 });
  const columns = [
    { id: 'now', label: periodLabel(period, texts.lang, balance) },
    { id: 'before', label: periodLabel(previousPeriod(period), texts.lang, balance) },
  ];
  const model = { ...base, columns: compare ? columns : columns.slice(0, 1), change: base.change && compare };
  const handlers = { onDownloadPdf, onDownloadExcel, onClosePeriod, onReopen: owner ? onReopen : undefined };
  const actions = useStatementActions({ final, ...handlers });
  const body = (
    <Statement.Root columns={model.columns} change={model.change}>
      <Statement.Heading
        company="Example Pharmacy"
        title={balance ? 'Balance sheet' : 'Profit and loss'}
        period={periodLine(period, texts, balance)}
      />
      <Statement.Model model={model} onOpen={onOpen} />
    </Statement.Root>
  );
  const page = (
    <Box maxW="64rem">
      {shell && <AppShell.PageActions phoneOnly main={actions.pdf} more={actions.more} />}
      <StatementHeader
        title={balance ? 'Balance sheet' : 'Profit and loss'}
        description="Revenue, costs and operating profit"
        kind={kind}
        onKindChange={(d) => {
          setKind(d.kind);
          onKindChange?.(d);
        }}
        periodText={periodLabel(period, texts.lang)}
        compare={compare}
        onCompareChange={(d) => setCompare(d.compare)}
        compareLabel={`vs ${columns[1].label}`}
        final={final}
        {...handlers}
        topBarActions={shell}
      />
      {print ? (
        <Statement.Print
          company={{ name: 'Example Pharmacy', address: 'Jl. Contoh No. 1, Bandung', taxId: '01.234.567.8-901.000' }}
          final={final}
          signers={[{ name: 'Rina', title: 'Admin' }, { name: 'Budi', title: 'Owner' }]}
          printedAt="31 December 2026"
        >
          {body}
        </Statement.Print>
      ) : (
        body
      )}
    </Box>
  );
  return shell ? <Shell>{page}</Shell> : page;
}

// Shell is a bare AppShell around the page: the top bar and the main area.
function Shell({ children }: { children: ReactNode }) {
  return (
    <AppShell.Root sidebarStorageKey={null}>
      <AppShell.TopBar brand={<AppShell.Brand>Example Pharmacy</AppShell.Brand>} actions={null} />
      <AppShell.Main>
        <AppShell.Page>{children}</AppShell.Page>
      </AppShell.Main>
    </AppShell.Root>
  );
}
