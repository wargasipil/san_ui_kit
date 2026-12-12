import { chakra, DatePicker, type SystemStyleObject, useDatePickerContext } from '@chakra-ui/react';
import { icons } from '../../icons';
import type { Texts } from '../../i18n/context';
import type { Lang } from '../../i18n/translate';
import { isSunday } from '../calendar';
import { formatMonth } from '../format';
import { isHoliday } from '../limits';
import { dateNames } from '../names';
import type { PickerTexts } from '../texts';

// MonthGrid is one month of the calendar: its title between the month
// buttons, the weekday row (Monday first, Sunday red) and the day grid. The
// grid is Chakra's (Ark UI) date-picker table, so it has the grid role, a
// label per day and the arrow keys; the looks are the kit's.

export interface MonthGridProps {
  // offset is the month after the first visible one (0, or 1 for the second of two).
  offset: number;
  showPrev: boolean;
  showNext: boolean;
  holidays: ReadonlySet<string>;
  lang: Lang;
  texts: Texts<PickerTexts>;
  styles: Record<'month' | 'header' | 'title' | 'nav' | 'table' | 'weekday' | 'cell' | 'day', SystemStyleObject>;
}

export function MonthGrid({ offset, showPrev, showNext, holidays, lang, texts, styles }: MonthGridProps) {
  const picker = useDatePickerContext();
  const shown =
    offset === 0 ? { weeks: picker.weeks, visibleRange: picker.visibleRange } : picker.getOffset({ months: offset });
  const first = shown.visibleRange.start;
  const title = formatMonth(first.year, first.month, lang);
  const names = dateNames[lang];
  return (
    <chakra.div css={styles.month} data-testid="calendar-month">
      <chakra.div css={styles.header}>
        {showPrev ? (
          <DatePicker.PrevTrigger asChild>
            <chakra.button type="button" css={styles.nav} aria-label={texts.text('prevMonth')}>
              <icons.previous aria-hidden />
            </chakra.button>
          </DatePicker.PrevTrigger>
        ) : (
          <chakra.span css={styles.nav} data-hidden="" aria-hidden />
        )}
        <chakra.div css={styles.title} aria-live="polite">
          {title}
        </chakra.div>
        {showNext ? (
          <DatePicker.NextTrigger asChild>
            <chakra.button type="button" css={styles.nav} aria-label={texts.text('nextMonth')}>
              <icons.next aria-hidden />
            </chakra.button>
          </DatePicker.NextTrigger>
        ) : (
          <chakra.span css={styles.nav} data-hidden="" aria-hidden />
        )}
      </chakra.div>
      <DatePicker.Table asChild id={`month-${offset}`} aria-label={title}>
        <chakra.table css={styles.table}>
          <DatePicker.TableHead asChild>
            <chakra.thead>
              <DatePicker.TableRow asChild>
                <chakra.tr>
                  {picker.weekDays.map((_, i) => (
                    <DatePicker.TableHeader key={names.weekdays[i]} asChild>
                      <chakra.th
                        css={styles.weekday}
                        scope="col"
                        abbr={names.weekdaysLong[i]}
                        data-sunday={i === 6 ? '' : undefined}
                      >
                        {names.weekdays[i]}
                      </chakra.th>
                    </DatePicker.TableHeader>
                  ))}
                </chakra.tr>
              </DatePicker.TableRow>
            </chakra.thead>
          </DatePicker.TableHead>
          <DatePicker.TableBody asChild>
            <chakra.tbody>
              {shown.weeks.map((week) => (
                <DatePicker.TableRow key={week[0].toString()} asChild>
                  <chakra.tr>
                    {week.map((day) => (
                      <DatePicker.TableCell key={day.toString()} value={day} visibleRange={shown.visibleRange} asChild>
                        <chakra.td css={styles.cell}>
                          <DatePicker.TableCellTrigger asChild>
                            <chakra.div
                              css={styles.day}
                              data-sunday={isSunday(day) ? '' : undefined}
                              data-holiday={isHoliday(day, holidays) ? '' : undefined}
                            >
                              {day.day}
                            </chakra.div>
                          </DatePicker.TableCellTrigger>
                        </chakra.td>
                      </DatePicker.TableCell>
                    ))}
                  </chakra.tr>
                </DatePicker.TableRow>
              ))}
            </chakra.tbody>
          </DatePicker.TableBody>
        </chakra.table>
      </DatePicker.Table>
    </chakra.div>
  );
}
