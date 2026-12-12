import { Button, chakra, type DateValue } from '@chakra-ui/react';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { isoDate, plainYmd, todayOf, type Ymd } from '../../dates/calendar';
import { formatDate } from '../../dates/format';
import { focusedDay, useControllable, useIsPhone, usePickerOpen } from '../../dates/hooks';
import { clampDay, dayProblem, holidaySet, isDayAllowed } from '../../dates/limits';
import { problemText } from '../../dates/messages';
import { parseDateText } from '../../dates/parse';
import { Calendar } from '../../dates/parts/Calendar';
import { PickerField } from '../../dates/parts/PickerField';
import { PickerLinks } from '../../dates/parts/PickerLinks';
import { PickerSurface } from '../../dates/parts/PickerSurface';
import { dayLimitsOf, type DayLimitProps, type PickerBaseProps } from '../../dates/props';
import { pickerTexts } from '../../dates/texts';
import { useTyping } from '../../dates/useTyping';
import { toDateValue } from '../../dates/values';
import { useTexts } from '../../i18n/context';
import { useSlotStyles } from '../../theme/recipe';
import type { datePickerRecipe } from './DatePicker.recipe';

// DatePicker chooses one day (guidelines, section 6, "Dates and times"). The
// field shows "Fri, 18 Dec 2026" and also takes typing, day first ("18/12/26",
// "181226", "18/12" for this year), with the result or the problem on the
// line under it. Its calendar button (or a click in the field, or the Down
// arrow) opens the calendar: a popup under the field on desktop, where a
// click on a day chooses it; a bottom sheet with large days and a Choose
// button on phones. Weeks start on Monday, Sundays and `holidays` are red,
// today has an outline, and days outside `min` / `max` or refused by
// `isDateUnavailable` are faded and cannot be chosen.
//
//   <Field.Root>
//     <Field.Label>Post date</Field.Label>
//     <DatePicker value={date} onValueChange={(d) => setDate(d.value)} min={parseDate(new Date())} />
//   </Field.Root>
//
// The value is Chakra's DateValue (a CalendarDate); onValueChange also gives
// its ISO day, "2026-12-18", the form to send to a server.

export interface DatePickerValueDetails {
  value: DateValue | null;
  // iso is "2026-12-18", or null when the field was cleared.
  iso: string | null;
}

export interface DatePickerProps extends PickerBaseProps, DayLimitProps {
  value?: DateValue | null;
  defaultValue?: DateValue | null;
  onValueChange?(details: DatePickerValueDetails): void;
}

export function DatePicker({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  min,
  max,
  isDateUnavailable,
  holidays,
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
  'data-testid': testId = 'date-picker',
}: DatePickerProps) {
  const styles = useSlotStyles<typeof datePickerRecipe>('sanDatePicker');
  const texts = useTexts(pickerTexts, translations);
  const { lang } = texts;
  const title = label ?? texts.text('chooseDate');
  const phone = useIsPhone();
  const popupId = useId();
  const fieldRef = useRef<HTMLDivElement>(null);
  const today = todayOf();
  const limits = useMemo(() => dayLimitsOf({ min, max, isDateUnavailable }), [min, max, isDateUnavailable]);
  const holidayDays = useMemo(() => holidaySet(holidays), [holidays]);

  const [value, setValue] = useControllable<Ymd | null>(
    valueProp === undefined ? undefined : valueProp && plainYmd(valueProp),
    defaultValue && plainYmd(defaultValue),
    (v) => onValueChange?.({ value: v && toDateValue(v), iso: v && isoDate(v) }),
  );
  const open = usePickerOpen(defaultOpen, onOpenChange);
  // draft is the day chosen in the phone sheet before Choose.
  const [draft, setDraft] = useState<Ymd | null>(value);
  const [focus, setFocus] = useState<Ymd>(clampDay(value ?? today, limits));

  const typing = useTyping<Ymd>({
    display: value ? formatDate(value, lang) : '',
    parse: (text) => parseDateText(text, today),
    check: (d) => dayProblem(d, limits),
    onCommit: (d) => {
      setValue(d);
      if (d) setFocus(d);
    },
  });
  const typed = typing.result;
  const typedIso = typed?.kind === 'value' ? isoDate(typed.value) : null;

  // While typing with the popup open, the calendar follows the typed day.
  useEffect(() => {
    if (typed?.kind === 'value') setFocus(clampDay(typed.value, limits));
  }, [typedIso]);

  const show: typeof open.show = (by) => {
    setDraft(value);
    setFocus(clampDay(typed?.kind === 'value' ? typed.value : (value ?? today), limits));
    open.show(by);
  };
  const choose = (d: Ymd | null) => {
    typing.reset();
    setValue(d);
    open.hide();
  };
  const pick = (days: Ymd[]) => {
    const d = days[0] ?? null;
    if (phone) setDraft(d);
    else choose(d);
  };

  const shown = phone ? draft : value;

  return (
    <chakra.div css={[styles.root, css]}>
      <PickerField
        icon="calendar"
        openLabel={texts.text('openDate')}
        typing={typing}
        lineValue={typed?.kind === 'value' ? formatDate(typed.value, lang) : null}
        thisYear={typed?.kind === 'value' && typed.thisYear}
        lineError={typed?.kind === 'problem' ? problemText(typed.problem, 'date', lang, texts.text) : null}
        open={open.open}
        onOpen={show}
        onClose={open.hide}
        popupId={popupId}
        placeholder={placeholder ?? texts.text('placeholderDate')}
        label={title}
        disabled={disabled}
        readOnly={readOnly}
        invalid={invalid}
        id={id}
        name={name}
        formValue={value ? isoDate(value) : ''}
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
            onClick={() => choose(draft)}
            data-testid={`${testId}-choose`}
          >
            {texts.text('choose')}
          </Button>
        }
      >
        <chakra.div css={styles.body}>
          <Calendar
            mode="single"
            label={title}
            value={shown ? [shown] : []}
            onChange={pick}
            key={isoDate(focus)}
            focus={focus}
            limits={limits}
            holidays={holidayDays}
            size={phone ? 'sheet' : 'popup'}
            lang={lang}
            texts={texts}
          />
          <PickerLinks
            onToday={() => {
              setFocus(today);
              if (phone) setDraft(today);
              else choose(today);
            }}
            todayDisabled={!isDayAllowed(today, limits)}
            onClear={() => choose(null)}
            texts={texts}
          />
        </chakra.div>
      </PickerSurface>
    </chakra.div>
  );
}
