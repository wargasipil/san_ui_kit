import type { DateValue, SystemStyleObject } from '@chakra-ui/react';
import type { Ref } from 'react';
import { plainYmd } from './calendar';
import type { DayLimits, HolidayList } from './limits';
import type { PickerTranslations } from './texts';
import { toDateValue } from './values';

// The props every picker takes.
export interface PickerBaseProps {
  // label is the title of the phone sheet and the popup, and names the input when no
  // Chakra Field label does. Default: "Choose a date" (and so on).
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  id?: string;
  // name adds a hidden input with the standard value, for a plain form submit.
  name?: string;
  defaultOpen?: boolean;
  onOpenChange?(details: { open: boolean }): void;
  translations?: PickerTranslations;
  inputRef?: Ref<HTMLInputElement>;
  css?: SystemStyleObject;
  'data-testid'?: string;
}

// The props of the pickers that choose days.
export interface DayLimitProps {
  // min / max: the earliest and latest day that may be chosen.
  min?: DateValue | null;
  max?: DateValue | null;
  // isDateUnavailable blocks single days (for example past days when scheduling).
  isDateUnavailable?(date: DateValue): boolean;
  // holidays show red like Sundays (the kit ships no holiday list): days or ISO strings.
  holidays?: HolidayList;
}

// dayLimitsOf turns the props into the limits the calendar and the typing check use.
export function dayLimitsOf({ min, max, isDateUnavailable }: DayLimitProps): DayLimits {
  return {
    min: min ? plainYmd(min) : null,
    max: max ? plainYmd(max) : null,
    isDateUnavailable: isDateUnavailable ? (d) => isDateUnavailable(toDateValue(d)) : null,
  };
}
