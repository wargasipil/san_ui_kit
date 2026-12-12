import { Button, chakra } from '@chakra-ui/react';
import { useId, useRef, useState } from 'react';
import { focusedOption, useControllable, useIsPhone, usePickerOpen } from '../../dates/hooks';
import { timeProblem } from '../../dates/limits';
import { problemText } from '../../dates/messages';
import { parseTimeText } from '../../dates/parse';
import { PickerField } from '../../dates/parts/PickerField';
import { PickerSurface } from '../../dates/parts/PickerSurface';
import { TimeColumns } from '../../dates/parts/TimeColumns';
import type { PickerBaseProps } from '../../dates/props';
import { pickerTexts } from '../../dates/texts';
import { formatHm, type Hm, type MinuteStep, parseHm } from '../../dates/time';
import { useTyping } from '../../dates/useTyping';
import { useTexts } from '../../i18n/context';
import { useSlotStyles } from '../../theme/recipe';
import type { timePickerRecipe } from './TimePicker.recipe';

// TimePicker chooses a time of day (guidelines, section 6, "Dates and
// times", rule 3): an hour column and a minute column, 24-hour in every
// language, minutes every 5 by default (`step` 1, 15 or 30). On desktop the
// columns open under the field: a click on an hour sets it, a click on a
// minute sets it and closes. On phones they open in a bottom sheet with a
// Choose button. The keyboard moves with the arrows (Left / Right between
// the columns) and picks with Enter. The field takes typing too: "2010",
// "20.10" or "20:10".
//
//   <TimePicker value={time} onValueChange={(d) => setTime(d.value)} min="08:00" max="17:00" />
//
// The value is the text "20:10" (24-hour), or null.

export interface TimePickerValueDetails {
  value: string | null;
}

export interface TimePickerProps extends PickerBaseProps {
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?(details: TimePickerValueDetails): void;
  // step: minutes between the choices of the minute column (5 by default).
  step?: MinuteStep;
  // min / max: the earliest and latest time ("08:00", "17:30").
  min?: string | null;
  max?: string | null;
}

export function TimePicker({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  step = 5,
  min,
  max,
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
  'data-testid': testId = 'time-picker',
}: TimePickerProps) {
  const styles = useSlotStyles<typeof timePickerRecipe>('sanTimePicker');
  const texts = useTexts(pickerTexts, translations);
  const { lang } = texts;
  const phone = useIsPhone();
  const popupId = useId();
  const fieldRef = useRef<HTMLDivElement>(null);
  const limits = { min, max };

  const [value, setValue] = useControllable<Hm | null>(
    valueProp === undefined ? undefined : parseHm(valueProp),
    parseHm(defaultValue),
    (v) => onValueChange?.({ value: v && formatHm(v) }),
  );
  const open = usePickerOpen(defaultOpen, onOpenChange);
  const [draft, setDraft] = useState<Hm | null>(value);
  const typing = useTyping<Hm>({
    display: value ? formatHm(value) : '',
    parse: parseTimeText,
    check: (t) => timeProblem(t, limits),
    onCommit: setValue,
  });
  const typed = typing.result;

  const choose = (t: Hm | null) => {
    typing.reset();
    setValue(t);
    open.hide();
  };
  const pick = (t: Hm, part: 'hour' | 'minute') => {
    if (phone) return setDraft(t);
    typing.reset();
    setValue(t);
    if (part === 'minute') open.hide();
  };
  // While typing with the columns open, they follow the typed time.
  const shown = typed?.kind === 'value' ? typed.value : phone ? draft : value;

  return (
    <chakra.div css={[styles.root, css]}>
      <PickerField
        icon="time"
        openLabel={texts.text('openTime')}
        typing={typing}
        lineValue={typed?.kind === 'value' ? formatHm(typed.value) : null}
        lineError={typed?.kind === 'problem' ? problemText(typed.problem, 'time', lang, texts.text) : null}
        open={open.open}
        onOpen={(by) => {
          setDraft(value);
          open.show(by);
        }}
        onClose={open.hide}
        popupId={popupId}
        placeholder={placeholder ?? texts.text('placeholderTime')}
        label={label ?? texts.text('chooseTime')}
        disabled={disabled}
        readOnly={readOnly}
        invalid={invalid}
        id={id}
        name={name}
        formValue={value ? formatHm(value) : ''}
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
        title={label ?? texts.text('chooseTime')}
        anchor={fieldRef}
        focusInside={() => focusedOption(popupId)}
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
          <TimeColumns
            value={shown}
            onChange={pick}
            step={step}
            limits={limits}
            size={phone ? 'sheet' : 'popup'}
            texts={texts}
          />
        </chakra.div>
      </PickerSurface>
    </chakra.div>
  );
}
