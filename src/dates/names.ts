import type { Lang } from '../i18n/translate';

// Day and month names of the kit's two languages. They are fixed here, not
// taken from the browser's Intl data, so every browser shows the same words
// ("Jum, 18 Des 2026") and the tests can check them. Weeks start on Monday in
// both languages (guidelines, section 6, "Dates and times", rule 8).

export interface DateNames {
  // weekdays from Monday to Sunday, short ("Mon", "Sen").
  weekdays: readonly string[];
  // weekdaysLong from Monday to Sunday ("Monday", "Senin"), for screen readers.
  weekdaysLong: readonly string[];
  // months from January to December, short ("Dec", "Des").
  months: readonly string[];
  // monthsLong from January to December ("December", "Desember").
  monthsLong: readonly string[];
}

export const dateNames: Readonly<Record<Lang, DateNames>> = {
  en: {
    weekdays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    weekdaysLong: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    monthsLong: [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ],
  },
  id: {
    weekdays: ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'],
    weekdaysLong: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'],
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'],
    monthsLong: [
      'Januari',
      'Februari',
      'Maret',
      'April',
      'Mei',
      'Juni',
      'Juli',
      'Agustus',
      'September',
      'Oktober',
      'November',
      'Desember',
    ],
  },
};

// localeOf is the BCP 47 tag handed to Chakra's calendar (screen-reader labels of the days).
export function localeOf(lang: Lang): string {
  return lang === 'id' ? 'id-ID' : 'en-GB';
}
