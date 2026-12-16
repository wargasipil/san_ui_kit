import { Box, Switch } from '@chakra-ui/react';
import {
  DatePicker,
  notify,
  type PeriodKind,
  periodLabel,
  periodOf,
  previousPeriod,
  StatementHeader,
  toDateValue,
  useT,
} from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import type { DemoKey } from '../demoMessages';

// The page's header: the period kind and a day of the period, the compare
// switch, Final once the period is closed, Download PDF and "..." (Excel,
// Close period; Reopen for the owner, which asks first).
export default function StatementHeaderDemo() {
  const { t, lang } = useT<DemoKey>();
  const [kind, setKind] = useState<PeriodKind>('month');
  const [day, setDay] = useState(toDateValue({ year: 2026, month: 12, day: 13 }));
  const [compare, setCompare] = useState(true);
  const [final, setFinal] = useState(false);
  const [owner, setOwner] = useState(true);
  const previous = previousPeriod(periodOf(kind, { year: day.year, month: day.month, day: day.day }));
  return (
    <Box w="full">
      <StatementHeader
        title={t('demo.st.profitTitle')}
        description={t('demo.st.pageDescription')}
        kind={kind}
        onKindChange={(d) => setKind(d.kind)}
        period={<DatePicker value={day} onValueChange={(d) => d.value && setDay(d.value)} label={t('statement.chooseDay')} />}
        compare={compare}
        onCompareChange={(d) => setCompare(d.compare)}
        compareLabel={t('statement.compareWith', { period: periodLabel(previous, lang) })}
        final={final}
        onDownloadPdf={() => notify(t('demo.st.pdf'), 'info')}
        onDownloadExcel={() => notify(t('demo.st.excel'), 'info')}
        onClosePeriod={() => {
          setFinal(true);
          notify(t('demo.st.closed'), 'success');
        }}
        onReopen={
          owner
            ? () => {
                setFinal(false);
                notify(t('demo.st.reopened'), 'success');
              }
            : undefined
        }
      />
      <Switch.Root size="sm" checked={owner} onCheckedChange={(d) => setOwner(d.checked)}>
        <Switch.HiddenInput />
        <Switch.Control />
        <Switch.Label>{t('demo.st.owner')}</Switch.Label>
      </Switch.Root>
    </Box>
  );
}
