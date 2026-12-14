import { chakra, type SystemStyleObject } from '@chakra-ui/react';
import type { ReactNode } from 'react';

// FormDialogSummary is one line that sums up the form before it is saved: a
// total ("Total 2 items", "Rp 4.080.000"), a count, a balance.
export interface FormDialogSummary {
  label: ReactNode;
  // value is shown semibold with even (tabular) digits, after the label.
  value?: ReactNode;
}

export interface FormDialogSummaryLineProps {
  summary: FormDialogSummary;
  styles: Record<'summary' | 'summaryLabel' | 'summaryValue', SystemStyleObject>;
}

// SummaryLine shows the summary: on the left of the desktop footer, its own
// line above the buttons on phones (label left, value right).
export function FormDialogSummaryLine({ summary, styles }: FormDialogSummaryLineProps) {
  return (
    <chakra.div css={styles.summary} data-testid="form-dialog-summary">
      <chakra.span css={styles.summaryLabel}>{summary.label}</chakra.span>
      {summary.value !== undefined && <chakra.span css={styles.summaryValue}>{summary.value}</chakra.span>}
    </chakra.div>
  );
}
