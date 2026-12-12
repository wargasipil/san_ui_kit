---
'@wargasipil/san-ui-kit': minor
---

Add the date and time pickers: `DatePicker`, `TimePicker`, `DateTimePicker` and `DateRangePicker`.

- One field per picker that shows the value (`Fri, 18 Dec 2026`, `Jum, 18 Des 2026`, `… · 20:00`,
  `14 Nov – 13 Dec 2026`) and takes typing, day first (`30/6/26`, `18-12-26`, `18.12.2026`, `181226`, `18/12` for this
  year, `18/12 2010`, `1/12-13/12`, `2010`), with a live line under it ("Becomes Tue, 30 Jun 2026 · Enter to use") and
  errors that say why ("June only has 30 days", a blocked day, out of range). The line is a polite live region.
- Desktop: a popup under the field. Phones (below `md`): a bottom sheet with large days, the field's label as title
  and a Choose / Apply button.
- The calendar is Chakra's DatePicker (Ark UI) in inline mode with the kit's looks: Monday first, Sundays and the
  app's `holidays` red, today outlined, the chosen day solid brand, days outside `min` / `max` or refused by
  `isDateUnavailable` faded and not selectable; "Today" and "Clear" under it.
- `TimePicker`: an hour column and a minute column (24-hour, `step` 5 by default, or 1, 15, 30; `min` / `max`), with
  arrows, Home / End, Page Up / Down, Left / Right between the columns and Enter.
- `DateTimePicker`: one field and one picker; on desktop the calendar with the columns beside it, on phones the
  calendar with a time row (`[20] : [00]`, each box opens its column).
- `DateRangePicker`: quick choices (Today, Yesterday, Last 7 days, Last 30 days, This month, Last month, This year,
  Custom; `presets` replaces them), two months on desktop and one with chips on phones, the summary
  "14 Nov – 13 Dec 2026 · 30 days", Cancel / Apply. An end chosen before the start is swapped.
- Values: `DateValue` + ISO day for a day, `[DateValue, DateValue]` + ISO days for a range, `"20:10"` for a time, a
  `Date` + ISO string with the user's offset for a date with a time; `name` adds a hidden input for plain forms.
- New dates layer (`src/dates`) with public helpers: `formatDate`, `formatDateTime`, `formatRange`, `formatMonth`,
  `formatShortDate`, `parseDateText`, `parseTimeText`, `parseDateTimeText`, `parseRangeText`, `isoDate`,
  `fromIsoDate`, `isoDateTime`, `toDateValue`, `toLocalDate`, `fromLocalDate`, `todayOf`, `addDays`, `addMonths`,
  `daysBetween`, `weekday`, `defaultRangePresets`, `dateNames`.
- New recipes `sanPickerField`, `sanCalendar`, `sanDatePicker`, `sanTimePicker`, `sanDateTimePicker`,
  `sanDateRangePicker`; new kit texts `picker.*` in English and Indonesian.
- Docs: a page per picker with live desktop and phone examples, and a "Dates and times" page (display, typing, the
  values to send to a server, the helpers).
