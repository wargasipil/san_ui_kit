import { Button, chakra, type DateValue } from '@chakra-ui/react';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { isoDate, plainYmd, todayOf, type Ymd } from '../../dates/calendar';
import { formatRange } from '../../dates/format';
import { focusedDay, useControllable, useIsPhone, usePickerOpen } from '../../dates/hooks';
import { holidaySet, rangeProblem } from '../../dates/limits';
import { problemText } from '../../dates/messages';
import { parseRangeText, type RangeValue } from '../../dates/parse';
import { Calendar } from '../../dates/parts/Calendar';
import { PickerField } from '../../dates/parts/PickerField';
import { PickerSurface } from '../../dates/parts/PickerSurface';
import { defaultRangePresets, type RangePreset } from '../../dates/presets';
import { dayLimitsOf, type DayLimitProps, type PickerBaseProps } from '../../dates/props';
import { pickerTexts } from '../../dates/texts';
import { useTyping } from '../../dates/useTyping';
import { toDateValue } from '../../dates/values';
import { useTexts } from '../../i18n/context';
import { useSlotStyles } from '../../theme/recipe';
import type { dateRangePickerRecipe } from './DateRangePicker.recipe';
import { Presets } from './parts/Presets';
import { Summary } from './parts/Summary';
import { activePreset, rangeFocus, rangeSummary } from './range';

// DateRangePicker chooses a period (guidelines, section 6, "Dates and times",
// rule 5). The field shows "14 Nov – 13 Dec 2026" and takes typing
// ("1/12-13/12"). On desktop the popup has the quick choices on the left
// (Today, Yesterday, Last 7 days, Last 30 days, This month, Last month, This
// year, Custom), two months, the summary "14 Nov – 13 Dec 2026 · 30 days"
// and Cancel / Apply. On phones the sheet has the quick choices as chips, one
// month, the summary and Apply. Tap the first day, then the last; a last day
// before the first swaps them. The first and last day are solid, the days
// between tinted.
//
//   <DateRangePicker value={period} onValueChange={(d) => setPeriod(d.value)} />
//
// The value is [start, end] as Chakra DateValues ([] when cleared);
// onValueChange also gives the ISO days and the number of days.

export interface DateRangePickerValueDetails {
  value: DateValue[];
  iso: [string, string] | null;
  days: number;
}

export interface DateRangePickerProps extends PickerBaseProps, DayLimitProps {
  value?: DateValue[] | null;
  defaultValue?: DateValue[] | null;
  onValueChange?(details: DateRangePickerValueDetails): void;
  // presets replaces the quick choices ([] hides them); see defaultRangePresets.
  presets?: readonly RangePreset[];
}

const toRange = (v: readonly DateValue[] | null | undefined): RangeValue | null =>
  v && v.length === 2 ? [plainYmd(v[0]), plainYmd(v[1])] : null;

export function DateRangePicker({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  presets = defaultRangePresets,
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
  'data-testid': testId = 'date-range-picker',
}: DateRangePickerProps) {
  const styles = useSlotStyles<typeof dateRangePickerRecipe>('sanDateRangePicker');
  const texts = useTexts(pickerTexts, translations);
  const { lang } = texts;
  const title = label ?? texts.text('chooseRange');
  const phone = useIsPhone();
  const months = phone ? 1 : 2;
  const popupId = useId();
  const fieldRef = useRef<HTMLDivElement>(null);
  const today = todayOf();
  const limits = useMemo(() => dayLimitsOf({ min, max, isDateUnavailable }), [min, max, isDateUnavailable]);
  const holidayDays = useMemo(() => holidaySet(holidays), [holidays]);

  const [value, setValue] = useControllable<RangeValue | null>(
    valueProp === undefined ? undefined : toRange(valueProp),
    toRange(defaultValue),
    (v) =>
      onValueChange?.({
        value: v ? v.map(toDateValue) : [],
        iso: v ? [isoDate(v[0]), isoDate(v[1])] : null,
        days: v ? rangeSummary(v).days : 0,
      }),
  );
  const open = usePickerOpen(defaultOpen, onOpenChange);
  const [draft, setDraft] = useState<Ymd[]>(value ?? []);
  const [focus, setFocus] = useState<Ymd>(rangeFocus(value ?? [], months, today));

  const typing = useTyping<RangeValue>({
    display: value ? formatRange(value[0], value[1], lang) : '',
    parse: (text) => parseRangeText(text, today),
    check: ([s, e]) => rangeProblem(s, e, limits),
    onCommit: setValue,
  });
  const typed = typing.result;
  const shown = typed?.kind === 'value' ? typed.value : draft;
  const typedKey = typed?.kind === 'value' ? typed.value.map(isoDate).join('/') : null;

  // While typing with the popup open, the calendar follows the typed period.
  useEffect(() => {
    if (typed?.kind === 'value') setFocus(rangeFocus(typed.value, months, today));
  }, [typedKey]);

  const apply = () => {
    if (draft.length !== 2) return;
    typing.reset();
    setValue([draft[0], draft[1]]);
    open.hide();
  };
  const pickPreset = (p: RangePreset) => {
    const r = p.range?.(today);
    if (!r) return setDraft([]);
    setDraft(r);
    setFocus(rangeFocus(r, months, today));
  };

  const applyButton = (
    <Button
      colorPalette="brand"
      css={phone ? styles.apply : undefined}
      size={phone ? 'lg' : 'sm'}
      onClick={apply}
      disabled={draft.length !== 2}
      data-testid={`${testId}-apply`}
    >
      {texts.text('apply')}
    </Button>
  );
  const summary = <Summary summary={rangeSummary(shown)} lang={lang} texts={texts} styles={styles} />;

  return (
    <chakra.div css={[styles.root, css]}>
      <PickerField
        icon="calendar"
        openLabel={texts.text('openDate')}
        typing={typing}
        lineValue={typed?.kind === 'value' ? formatRange(typed.value[0], typed.value[1], lang) : null}
        thisYear={typed?.kind === 'value' && typed.thisYear}
        lineError={typed?.kind === 'problem' ? problemText(typed.problem, 'range', lang, texts.text) : null}
        open={open.open}
        onOpen={(by) => {
          setDraft(value ?? []);
          setFocus(rangeFocus(value ?? [], months, today));
          open.show(by);
        }}
        onClose={open.hide}
        popupId={popupId}
        placeholder={placeholder ?? texts.text('placeholderRange')}
        label={title}
        disabled={disabled}
        readOnly={readOnly}
        invalid={invalid}
        id={id}
        name={name}
        formValue={value ? `${isoDate(value[0])}/${isoDate(value[1])}` : ''}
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
          <>
            {summary}
            {applyButton}
          </>
        }
      >
        <chakra.div css={styles.body}>
          <Presets
            presets={presets}
            active={activePreset(draft, presets, today)}
            onPick={pickPreset}
            variant={phone ? 'chips' : 'list'}
            texts={texts}
            styles={styles}
          />
          <chakra.div css={styles.main}>
            <Calendar
              key={`${isoDate(focus)}-${months}`}
              mode="range"
              label={title}
              value={shown}
              onChange={setDraft}
              focus={focus}
              months={months}
              limits={limits}
              holidays={holidayDays}
              size={phone ? 'sheet' : 'popup'}
              lang={lang}
              texts={texts}
            />
            {!phone && (
              <chakra.div css={styles.footer}>
                {summary}
                <chakra.div css={styles.actions}>
                  <Button variant="outline" size="sm" onClick={open.hide}>
                    {texts.text('cancel')}
                  </Button>
                  {applyButton}
                </chakra.div>
              </chakra.div>
            )}
          </chakra.div>
        </chakra.div>
      </PickerSurface>
    </chakra.div>
  );
}
