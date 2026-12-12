import { chakra, type SystemStyleObject } from '@chakra-ui/react';
import type { Texts } from '../../../i18n/context';
import type { Lang } from '../../../i18n/translate';
import { formatRange, formatShortDate } from '../../../dates/format';
import type { PickerTexts } from '../../../dates/texts';
import type { RangeSummary } from '../range';

// Summary is the line under the range calendar: "14 Nov – 13 Dec 2026 · 30
// days", or what to tap next while the range is not complete. Screen readers
// hear it politely after each tap.

export interface SummaryProps {
  summary: RangeSummary;
  lang: Lang;
  texts: Texts<PickerTexts>;
  styles: Record<'summary' | 'summaryRange' | 'summaryDays', SystemStyleObject>;
}

export function Summary({ summary, lang, texts, styles }: SummaryProps) {
  const { start, end, days } = summary;
  return (
    <chakra.div css={styles.summary} aria-live="polite" data-testid="range-summary">
      {start && end ? (
        <>
          <chakra.span css={styles.summaryRange}>{formatRange(start, end, lang)}</chakra.span>
          <chakra.span css={styles.summaryDays}> · {texts.count('days', days)}</chakra.span>
        </>
      ) : start ? (
        <>
          <chakra.span css={styles.summaryRange}>{formatShortDate(start, lang)} – …</chakra.span>
          <chakra.span css={styles.summaryDays}> · {texts.text('pickEnd')}</chakra.span>
        </>
      ) : (
        <chakra.span css={styles.summaryDays}>{texts.text('pickStart')}</chakra.span>
      )}
    </chakra.div>
  );
}
