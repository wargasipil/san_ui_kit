import { Button, Stack } from '@chakra-ui/react';
import { icons, longDate, Statement, type StatementPrintHandle, useT } from '@wargasipil/san-ui-kit';
import { useRef } from 'react';
import type { DemoKey } from '../demoMessages';

// The paper copy: letterhead, the statement, signatures and the Draft /
// Final footer. Print sends only the paper to the browser's print dialog,
// with page numbers in the margin; "Save as PDF" there makes the PDF.
export default function StatementPrintDemo() {
  const { t, lang } = useT<DemoKey>();
  const paper = useRef<StatementPrintHandle>(null);
  return (
    <Stack w="full" gap="4" align="flex-start">
      <Button variant="outline" size="sm" colorPalette="brand" onClick={() => paper.current?.print()}>
        <icons.print />
        {t('demo.st.print')}
      </Button>
      <Statement.Print
        handle={paper}
        company={{ name: t('demo.st.company'), address: t('demo.st.address'), taxId: '01.234.567.8-901.000' }}
        final
        signers={[{ name: t('demo.st.signer'), title: t('demo.st.signerTitle') }, {}]}
        printedAt={longDate({ year: 2026, month: 12, day: 13 }, lang)}
      >
        <Statement.Root columns={[{ id: '2026', label: '2026' }]}>
          <Statement.Heading
            company={t('demo.st.company')}
            title={t('demo.st.profitTitle')}
            period={t('statement.for.year', { date: longDate({ year: 2026, month: 12, day: 31 }, lang) })}
          />
          <Statement.Columns>
            <Statement.Line label={t('demo.st.sales')} values={[1032400000]} />
            <Statement.Line label={t('demo.st.cogs')} values={[-765075000]} />
            <Statement.Total label={t('demo.st.gross')} values={[267325000]} />
          </Statement.Columns>
        </Statement.Root>
      </Statement.Print>
    </Stack>
  );
}
