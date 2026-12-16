import type { I18n } from '@wargasipil/san-ui-kit';
import type { SsetPageKey } from './messages';
import type { FieldError } from './settings';

// errorText is the message of a check's error, or undefined without one.
export const errorText = (t: I18n<SsetPageKey>['t'], e: FieldError | undefined) =>
  e ? t(e.key as SsetPageKey, e.vars) : undefined;
