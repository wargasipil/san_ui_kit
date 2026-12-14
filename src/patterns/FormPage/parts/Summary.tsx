import { chakra } from '@chakra-ui/react';
import type { ReactNode } from 'react';
import { useFormPage } from '../context';

// FormPageSummary is one line that sums up the form before it is saved: a
// total ("Total 2 items", "Rp 4.080.000"), the count of lines, a balance.
export interface FormPageSummary {
  label: ReactNode;
  // value is shown semibold with even (tabular) digits, after the label.
  value?: ReactNode;
}

// Summary is the save bar's summary line: next to the "Unsaved changes"
// status from `md` on, its own line above the buttons on phones (label on
// the left, value on the right).
export function Summary({ summary }: { summary: FormPageSummary }) {
  const { styles } = useFormPage();
  return (
    <chakra.div css={styles.summary} data-testid="form-page-summary">
      <chakra.span css={styles.summaryLabel}>{summary.label}</chakra.span>
      {summary.value !== undefined && <chakra.span css={styles.summaryValue}>{summary.value}</chakra.span>}
    </chakra.div>
  );
}
