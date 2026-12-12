import { Button, chakra } from '@chakra-ui/react';
import { useId, useMemo, useRef, useState } from 'react';
import { isoDate } from '../../dates/calendar';
import { formatDateTime } from '../../dates/format';
import { focusedDay, useControllable, useIsPhone, usePickerOpen } from '../../dates/hooks';
import { holidaySet } from '../../dates/limits';
import { problemText } from '../../dates/messages';
import type { DateTimeValue } from '../../dates/parse';
import { Calendar } from '../../dates/parts/Calendar';
import { PickerField } from '../../dates/parts/PickerField';
import { PickerSurface } from '../../dates/parts/PickerSurface';
import { TimeColumns } from '../../dates/parts/TimeColumns';
import { dayLimitsOf, type DayLimitProps, type PickerBaseProps } from '../../dates/props';
import { pickerTexts } from '../../dates/texts';
import type { Hm, MinuteStep } from '../../dates/time';
import { fromLocalDate, isoDateTime, toLocalDate } from '../../dates/values';
import { icons } from '../../icons';
import { useTexts } from '../../i18n/context';
import { useSlotStyles } from '../../theme/recipe';
import type { dateTimePickerRecipe } from './DateTimePicker.recipe';
import { TimeRow, type TimeView } from './parts/TimeRow';
import { useDateTimeDraft } from './useDateTimeDraft';

// DateTimePicker chooses a day and a time in one field and one picker
// (guidelines, section 6, "Dates and times", rule 4). The field shows
// "Fri, 18 Dec 2026 · 20:00" and takes typing ("18/12 2010"). On desktop the
// popup holds the calendar with the hour and minute columns beside it: the
// value changes as soon as a day and a time are chosen, and the popup closes
// after the minute. On phones the sheet holds the calendar with a time row
// under it ([20] : [00], each box opens its column) and a Choose button.
//
//   <DateTimePicker value={at} onValueChange={(d) => setAt(d.value)} min={parseDate(new Date())} />
//
// The value is a JS Date in the user's own time zone; onValueChange also
// gives the ISO moment with the user's offset, "2026-12-18T20:00:00+07:00".

export interface DateTimePickerValueDetails {
  value: Date | null;
  iso: string | null;
}

export interface DateTimePickerProps extends PickerBaseProps, DayLimitProps {
  value?: Date | null;
  defaultValue?: Date | null;
  onValueChange?(details: DateTimePickerValueDetails): void;
  step?: MinuteStep;
  // minTime / maxTime: the earliest and latest time of any day ("08:00", "17:00").
  minTime?: string | null;
  maxTime?: string | null;
}

export function DateTimePicker({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  min,
  max,
  isDateUnavailable,
  holidays,
  step = 5,
  minTime,
  maxTime,
  label,
  placeholder,
  disabled,
  readOnly,
  invalid,
  id,
  name,
  defaultOpen,
  onOpenChange,
  translations,
  inputRef,
  css,
  'data-testid': testId = 'date-time-picker',
}: DateTimePickerProps) {
  const styles = useSlotStyles<typeof dateTimePickerRecipe>('sanDateTimePicker');
  const texts = useTexts(pickerTexts, translations);
  const { lang } = texts;
  const title = label ?? texts.text('chooseDateTime');
  const phone = useIsPhone();
  const popupId = useId();
  const fieldRef = useRef<HTMLDivElement>(null);
  const limits = useMemo(() => dayLimitsOf({ min, max, isDateUnavailable }), [min, max, isDateUnavailable]);
  const holidayDays = useMemo(() => holidaySet(holidays), [holidays]);
  const timeLimits = { min: minTime, max: maxTime };

  const [value, setValue] = useControllable<DateTimeValue | null>(
    valueProp === undefined ? undefined : valueProp && fromLocalDate(valueProp),
    defaultValue && fromLocalDate(defaultValue),
    (v) => {
      const at = v && toLocalDate(v.date, v.time);
      onValueChange?.({ value: at, iso: at && isoDateTime(at) });
    },
  );
  const open = usePickerOpen(defaultOpen, onOpenChange);
  const state = useDateTimeDraft({ value, setValue, limits, timeLimits, lang });
  const { draft, setDraft, typed, typing } = state;
  const [view, setView] = useState<TimeView>('calendar');

  const choose = (v: DateTimeValue | null) => {
    typing.reset();
    setValue(v);
    open.hide();
  };
  // On desktop a day or a time changes the value once both are there; the minute closes the popup.
  const update = (date = draft.date, time = draft.time, close = false) => {
    setDraft({ date, time });
    if (phone || !date || !time) return;
    typing.reset();
    setValue({ date, time });
    if (close) open.hide();
  };
  const pickTime = (time: Hm, part: 'hour' | 'minute') => {
    update(draft.date, time, part === 'minute');
    if (phone) setView('calendar');
  };

  const calendar = (
    <Calendar
      key={isoDate(state.focus)}
      mode="single"
      label={title}
      value={draft.date ? [draft.date] : []}
      onChange={(days) => update(days[0] ?? null, draft.time)}
      focus={state.focus}
      limits={limits}
      holidays={holidayDays}
      size={phone ? 'sheet' : 'popup'}
      lang={lang}
      texts={texts}
    />
  );
  const columns = (only?: 'hour' | 'minute') => (
    <TimeColumns
      value={draft.time}
      onChange={pickTime}
      step={step}
      limits={timeLimits}
      size={phone ? 'sheet' : 'popup'}
      texts={texts}
      only={only}
    />
  );

  return (
    <chakra.div css={[styles.root, css]}>
      <PickerField
        icon="calendar"
        openLabel={texts.text('openDate')}
        typing={typing}
        lineValue={typed?.kind === 'value' ? formatDateTime(typed.value.date, typed.value.time, lang) : null}
        thisYear={typed?.kind === 'value' && typed.thisYear}
        lineError={typed?.kind === 'problem' ? problemText(typed.problem, 'dateTime', lang, texts.text) : null}
        open={open.open}
        onOpen={(by) => {
          state.reset();
          setView('calendar');
          open.show(by);
        }}
        onClose={open.hide}
        popupId={popupId}
        placeholder={placeholder ?? texts.text('placeholderDateTime')}
        label={title}
        disabled={disabled}
        readOnly={readOnly}
        invalid={invalid}
        id={id}
        name={name}
        formValue={value ? isoDateTime(toLocalDate(value.date, value.time)) : ''}
        inputRef={inputRef}
        fieldRef={fieldRef}
        texts={texts}
        testId={testId}
      />
      <PickerSurface
        open={open.open}
        onClose={open.hide}
        phone={phone}
        id={popupId}
        title={title}
        anchor={fieldRef}
        focusInside={() => focusedDay(popupId)}
        focusOnOpen={phone || open.focusInside}
        texts={texts}
        testId={testId}
        footer={
          <Button
            css={styles.choose}
            colorPalette="brand"
            size="lg"
            disabled={!draft.date || !draft.time}
            onClick={() => draft.date && draft.time && choose({ date: draft.date, time: draft.time })}
            data-testid={`${testId}-choose`}
          >
            {texts.text('choose')}
          </Button>
        }
      >
        {phone ? (
          <chakra.div css={styles.body}>
            {view === 'calendar' ? calendar : columns(view)}
            <TimeRow time={draft.time} view={view} onView={setView} texts={texts} styles={styles} />
          </chakra.div>
        ) : (
          <chakra.div css={styles.body}>
            {calendar}
            <chakra.div css={styles.side}>
              <chakra.div css={styles.sideLabel}>
                <icons.time aria-hidden />
                {texts.text('time')}
              </chakra.div>
              {columns()}
            </chakra.div>
          </chakra.div>
        )}
      </PickerSurface>
    </chakra.div>
  );
}
