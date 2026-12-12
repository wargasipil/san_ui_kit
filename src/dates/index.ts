// The dates layer: what the four pickers share (guidelines, section 6,
// "Dates and times"). Pure helpers to read typing, show dates and work with
// days and times, plus the parts of the pickers. It sits next to theme, i18n,
// icons and loading, so every picker component can use it.
//
// Public: the helpers below (an app can show and read dates the same way the
// pickers do). The parts (Calendar, TimeColumns, PickerField...) are internal.

export {
  addDays,
  addMonths,
  compareYmd,
  daysBetween,
  daysInMonth,
  fromIsoDate,
  isoDate,
  orderRange,
  todayOf,
  weekday,
  type Ymd,
} from './calendar';
export {
  formatDate,
  formatDateLong,
  formatDateTime,
  formatMonth,
  formatRange,
  formatShortDate,
} from './format';
export { type HolidayList } from './limits';
export { dateNames, type DateNames } from './names';
export {
  type DateProblem,
  type DateTimeValue,
  parseDateText,
  parseDateTimeText,
  parseRangeText,
  type Parsed,
  parseTimeText,
  type RangeValue,
} from './parse';
export { defaultRangePresets, type RangePreset } from './presets';
export { type DayLimitProps, type PickerBaseProps } from './props';
export { pickerTexts, type PickerTranslations } from './texts';
export { formatHm, type Hm, type MinuteStep, minuteSteps, parseHm } from './time';
export { fromLocalDate, isoDateTime, toDateValue, toLocalDate } from './values';
