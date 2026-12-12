import { chakra, DatePicker, type DateValue } from '@chakra-ui/react';
import { useMemo } from 'react';
import type { Texts } from '../../i18n/context';
import type { Lang } from '../../i18n/translate';
import { useSlotStyles } from '../../theme/recipe';
import type { calendarRecipe } from '../Calendar.recipe';
import { plainYmd, type Ymd } from '../calendar';
import { formatDateLong } from '../format';
import { type DayLimits, isHoliday } from '../limits';
import { localeOf } from '../names';
import type { PickerTexts } from '../texts';
import { toDateValue } from '../values';
import { MonthGrid } from './MonthGrid';

// Calendar is the month grid every date picker shows, built on Chakra's
// DatePicker (Ark UI) in inline mode: it keeps the grid role, the arrow keys,
// Page Up / Page Down and Enter, and the day labels for screen readers. The
// kit adds Monday first, red Sundays and holidays, the blocked days, its own
// month and day names, and one or two months side by side.

export interface CalendarProps {
  mode: 'single' | 'range';
  // value is the chosen day, or the first and last day of a range (one while the range is half chosen).
  value: readonly Ymd[];
  onChange(value: Ymd[]): void;
  // focus is the day the keyboard starts on; its month is the one shown first. The
  // calendar keeps its own focus from there: to jump elsewhere (typing, Today),
  // render it with a new `key`.
  focus: Ymd;
  months?: 1 | 2;
  limits: DayLimits;
  holidays: ReadonlySet<string>;
  size: 'popup' | 'sheet';
  lang: Lang;
  texts: Texts<PickerTexts>;
  // label names the calendar for screen readers (the picker's title).
  label: string;
}

// The user's own time zone: Ark marks "today" in it (rule 10), as todayOf() does.
const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

export function Calendar({
  mode,
  value,
  onChange,
  focus,
  months = 1,
  limits,
  holidays,
  size,
  lang,
  texts,
  label,
}: CalendarProps) {
  const styles = useSlotStyles<typeof calendarRecipe>('sanCalendar', { size });
  const values = useMemo(() => value.map(toDateValue), [value]);
  const translations = useMemo(
    () => ({
      dayCell: (state: { value: DateValue; selected: boolean }) => {
        const words = formatDateLong(state.value, lang);
        return isHoliday(state.value, holidays) ? `${words}, ${texts.text('holiday')}` : words;
      },
      content: label,
      prevTrigger: () => texts.text('prevMonth'),
      nextTrigger: () => texts.text('nextMonth'),
    }),
    [lang, holidays, texts, label],
  );
  const { isDateUnavailable } = limits;
  return (
    <DatePicker.Root
      unstyled
      inline
      selectionMode={mode}
      value={values}
      onValueChange={(d) => onChange(d.value.map(plainYmd))}
      defaultFocusedValue={toDateValue(focus)}
      startOfWeek={1}
      timeZone={timeZone}
      locale={localeOf(lang)}
      numOfMonths={months}
      min={limits.min ? toDateValue(limits.min) : undefined}
      max={limits.max ? toDateValue(limits.max) : undefined}
      isDateUnavailable={isDateUnavailable ? (d) => isDateUnavailable(plainYmd(d)) : undefined}
      translations={translations}
      css={styles.root}
      data-testid="calendar"
    >
      {/* Ark looks for the keyboard's day inside Content, so the inline calendar keeps one. */}
      <DatePicker.Content asChild>
        <chakra.div>
          <DatePicker.View view="day" asChild>
            <chakra.div css={styles.months}>
              {Array.from({ length: months }, (_, i) => (
                <MonthGrid
                  key={i}
                  offset={i}
                  showPrev={i === 0}
                  showNext={i === months - 1}
                  holidays={holidays}
                  lang={lang}
                  texts={texts}
                  styles={styles}
                />
              ))}
            </chakra.div>
          </DatePicker.View>
        </chakra.div>
      </DatePicker.Content>
    </DatePicker.Root>
  );
}
