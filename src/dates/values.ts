import { type DateValue, parseDate } from '@chakra-ui/react';
import { isoDate, plainYmd, type Ymd } from './calendar';
import type { Hm } from './time';

// The values the pickers hand to an app (guidelines, section 6, "Dates and
// times", rule 10). Each is a standard value an app can send to its server
// unchanged:
//
//   DatePicker       DateValue (Chakra's CalendarDate)   + iso "2026-12-18"
//   DateRangePicker  [DateValue, DateValue]              + iso ["2026-11-14", "2026-12-13"]
//   TimePicker       "20:00"
//   DateTimePicker   Date (the moment, user's time zone) + iso "2026-12-18T20:00:00+07:00"
//
// A day has no time zone: "2026-12-18" is the same day everywhere. A date with
// a time is a moment: the ISO string carries the user's offset, so a server
// in another zone stores the same instant.

// toDateValue turns a day into Chakra's DateValue.
export function toDateValue(d: Ymd): DateValue {
  return parseDate(isoDate(plainYmd(d)));
}

// toLocalDate is the JS Date of a day and time in the user's time zone.
export function toLocalDate(d: Ymd, t: Hm): Date {
  return new Date(d.year, d.month - 1, d.day, t.hour, t.minute, 0, 0);
}

// fromLocalDate splits a JS Date into its day and time in the user's time zone.
export function fromLocalDate(date: Date): { date: Ymd; time: Hm } {
  return {
    date: { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() },
    time: { hour: date.getHours(), minute: date.getMinutes() },
  };
}

const pad = (n: number) => String(Math.abs(n)).padStart(2, '0');

// isoDateTime is the moment with the user's offset: "2026-12-18T20:00:00+07:00".
export function isoDateTime(date: Date): string {
  const off = -date.getTimezoneOffset();
  const sign = off >= 0 ? '+' : '-';
  const zone = `${sign}${pad(Math.trunc(off / 60))}:${pad(off % 60)}`;
  const day = isoDate({ year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() });
  return `${day}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}${zone}`;
}
