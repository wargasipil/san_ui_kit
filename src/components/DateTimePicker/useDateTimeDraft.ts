import { useEffect, useState } from 'react';
import { isoDate, todayOf, type Ymd } from '../../dates/calendar';
import { clampDay, dayProblem, type DayLimits, timeProblem } from '../../dates/limits';
import { type DateTimeValue, parseDateTimeText } from '../../dates/parse';
import { formatDateTime } from '../../dates/format';
import type { Lang } from '../../i18n/translate';
import { formatHm, type TimeLimits } from '../../dates/time';
import { useTyping } from '../../dates/useTyping';

// useDateTimeDraft keeps what the DateTimePicker's popup or sheet has chosen
// so far: a day, a time, or both. The value changes only when both are there.

export interface DateTimeDraft {
  date: Ymd | null;
  time: DateTimeValue['time'] | null;
}

export function useDateTimeDraft({
  value,
  setValue,
  limits,
  timeLimits,
  lang,
}: {
  value: DateTimeValue | null;
  setValue(v: DateTimeValue | null): void;
  limits: DayLimits;
  timeLimits: TimeLimits;
  lang: Lang;
}) {
  const today = todayOf();
  const [draft, setDraft] = useState<DateTimeDraft>({ date: value?.date ?? null, time: value?.time ?? null });
  const [focus, setFocus] = useState<Ymd>(clampDay(value?.date ?? today, limits));

  const typing = useTyping<DateTimeValue>({
    display: value ? formatDateTime(value.date, value.time, lang) : '',
    parse: (text) => parseDateTimeText(text, today, value?.time),
    check: (v) => dayProblem(v.date, limits) ?? timeProblem(v.time, timeLimits),
    onCommit: (v) => {
      setValue(v);
      if (v) setFocus(v.date);
    },
  });
  const typed = typing.result;
  const typedKey = typed?.kind === 'value' ? `${isoDate(typed.value.date)} ${formatHm(typed.value.time)}` : null;

  // While typing with the popup open, the calendar and columns follow the typed value.
  useEffect(() => {
    if (typed?.kind !== 'value') return;
    setFocus(clampDay(typed.value.date, limits));
    setDraft({ date: typed.value.date, time: typed.value.time });
  }, [typedKey]);

  return {
    draft,
    setDraft,
    focus,
    setFocus,
    typing,
    typed,
    today,
    // reset starts the draft from the value (when the picker opens).
    reset: () => {
      setDraft({ date: value?.date ?? null, time: value?.time ?? null });
      setFocus(clampDay(value?.date ?? today, limits));
    },
  };
}
