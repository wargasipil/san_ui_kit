import { chakra, type SystemStyleObject } from '@chakra-ui/react';
import { icons } from '../../icons';
import type { Texts } from '../../i18n/context';
import type { PickerTexts } from '../texts';

// ResultLine is the line under a picker field while the user types: what
// the text becomes ("Becomes Tue, 30 Jun 2026 · Enter to use", with "(this
// year)" when no year was typed), or why it cannot be used, in red. It is a
// polite live region, so screen readers read it after the typing pauses.

export interface ResultLineProps {
  id: string;
  // value is the formatted result; error the sentence of a problem. Neither: an empty line.
  value?: string | null;
  thisYear?: boolean;
  error?: string | null;
  texts: Texts<PickerTexts>;
  styles: Record<'line' | 'lineValue' | 'lineIcon', SystemStyleObject>;
}

// mark stands in for the value, so the bold value can sit inside the translated sentence.
const mark = '%%value%%';

export function ResultLine({ id, value, thisYear, error, texts, styles }: ResultLineProps) {
  const [before, after] = texts.text('becomes', { value: mark }).split(mark);
  return (
    <chakra.div
      id={id}
      css={styles.line}
      aria-live="polite"
      data-kind={error ? 'error' : value ? 'value' : undefined}
      data-testid="picker-line"
    >
      {error ? (
        <>
          <chakra.span css={styles.lineIcon}>
            <icons.failed aria-hidden />
          </chakra.span>
          <span>{error}</span>
        </>
      ) : value ? (
        <>
          <chakra.span css={styles.lineIcon}>
            <icons.calendar aria-hidden />
          </chakra.span>
          <span>
            {before}
            <chakra.span css={styles.lineValue}>{value}</chakra.span>
            {after}
            {thisYear ? ` ${texts.text('thisYear')}` : ''}
            {` · ${texts.text('enterToUse')}`}
          </span>
        </>
      ) : null}
    </chakra.div>
  );
}
