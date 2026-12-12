import { Button, chakra, type SystemStyleObject } from '@chakra-ui/react';
import { icons } from '../../../icons';
import type { Texts } from '../../../i18n/context';
import type { PickerTexts } from '../../../dates/texts';
import type { Hm } from '../../../dates/time';

// TimeRow is the time line of the phone sheet, under the calendar:
// "Time   [20] : [00]". Each box opens its column in place of the calendar;
// the open one is marked (aria-expanded).

export type TimeView = 'calendar' | 'hour' | 'minute';

export interface TimeRowProps {
  time: Hm | null;
  view: TimeView;
  onView(view: TimeView): void;
  texts: Texts<PickerTexts>;
  styles: Record<'timeRow' | 'timeLabel' | 'timeBox' | 'colon', SystemStyleObject>;
}

const two = (n: number | undefined) => (n === undefined ? '--' : String(n).padStart(2, '0'));

export function TimeRow({ time, view, onView, texts, styles }: TimeRowProps) {
  const toggle = (part: 'hour' | 'minute') => onView(view === part ? 'calendar' : part);
  return (
    <chakra.div css={styles.timeRow} data-testid="time-row">
      <chakra.span css={styles.timeLabel}>
        <icons.time aria-hidden />
        {texts.text('time')}
      </chakra.span>
      <Button
        variant="outline"
        css={styles.timeBox}
        aria-label={texts.text('hourValue', { value: two(time?.hour) })}
        aria-expanded={view === 'hour'}
        onClick={() => toggle('hour')}
        data-testid="time-row-hour"
      >
        {two(time?.hour)}
      </Button>
      <chakra.span css={styles.colon} aria-hidden>
        :
      </chakra.span>
      <Button
        variant="outline"
        css={styles.timeBox}
        aria-label={texts.text('minuteValue', { value: two(time?.minute) })}
        aria-expanded={view === 'minute'}
        onClick={() => toggle('minute')}
        data-testid="time-row-minute"
      >
        {two(time?.minute)}
      </Button>
    </chakra.div>
  );
}
