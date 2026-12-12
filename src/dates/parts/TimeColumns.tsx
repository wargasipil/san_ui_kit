import { chakra } from '@chakra-ui/react';
import { useRef } from 'react';
import type { Texts } from '../../i18n/context';
import { useSlotStyles } from '../../theme/recipe';
import type { calendarRecipe } from '../Calendar.recipe';
import type { PickerTexts } from '../texts';
import { type Hm, hourOptions, type MinuteStep, minuteOptions, type TimeLimits, withHour } from '../time';
import { TimeColumn } from './TimeColumn';

// TimeColumns is the hour column and the minute column side by side
// (guidelines, section 6, "Dates and times", rule 3): 24-hour, minutes every
// `step`, inside the app's earliest and latest time. onChange says which
// column was used, so a picker can close after the minute.

export interface TimeColumnsProps {
  value: Hm | null;
  onChange(value: Hm, part: 'hour' | 'minute'): void;
  step: MinuteStep;
  limits: TimeLimits;
  size: 'popup' | 'sheet';
  texts: Texts<PickerTexts>;
  // only shows one of the columns (the phone's date-and-time sheet opens one at a time).
  only?: 'hour' | 'minute';
}

export function TimeColumns({ value, onChange, step, limits, size, texts, only }: TimeColumnsProps) {
  const styles = useSlotStyles<typeof calendarRecipe>('sanCalendar', { size });
  const hours = hourOptions(step, limits);
  // A chosen hour outside the limits (a value from before they changed) shows the first hour's minutes.
  const hour = value && hours.includes(value.hour) ? value.hour : (hours[0] ?? 0);
  const minutes = minuteOptions(hour, step, limits);
  const lists = useRef<Record<'hour' | 'minute', HTMLDivElement | null>>({ hour: null, minute: null });
  const moveTo = (part: 'hour' | 'minute') =>
    lists.current[part]?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
  const two = (n: number) => String(n).padStart(2, '0');
  return (
    <chakra.div css={styles.columns} data-testid="time-columns">
      {only !== 'minute' && (
        <TimeColumn
          label={texts.text('hour')}
          optionLabel={(n) => texts.text('hourValue', { value: two(n) })}
          options={hours}
          value={value?.hour ?? null}
          onSelect={(h) => onChange(withHour(value, h, step, limits), 'hour')}
          onSideKey={(side) => side === 'right' && moveTo('minute')}
          testId="hour-column"
          styles={styles}
          listRef={(el) => {
            lists.current.hour = el;
          }}
        />
      )}
      {only !== 'hour' && (
        <TimeColumn
          label={texts.text('minute')}
          optionLabel={(n) => texts.text('minuteValue', { value: two(n) })}
          options={minutes}
          value={value?.minute ?? null}
          onSelect={(m) => onChange({ hour, minute: m }, 'minute')}
          onSideKey={(side) => side === 'left' && moveTo('hour')}
          testId="minute-column"
          styles={styles}
          listRef={(el) => {
            lists.current.minute = el;
          }}
        />
      )}
    </chakra.div>
  );
}
