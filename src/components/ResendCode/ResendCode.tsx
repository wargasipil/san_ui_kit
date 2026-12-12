import { Button, chakra, type HTMLChakraProps, VisuallyHidden } from '@chakra-ui/react';
import { type Ref, useEffect, useState } from 'react';
import { type Translations, useTexts } from '../../i18n/context';
import type { KitKey } from '../../i18n/translate';
import { useBusyAction, useLoadingState } from '../../loading';
import { useSlotStyles } from '../../theme/recipe';
import { formatCountdown, secondsLeft } from './countdown';
import type { resendCodeRecipe } from './ResendCode.recipe';

// ResendCode is the line under a code field: "Did not get it? Resend in
// 0:42", counting down, then "Resend code" as a link-style button. While the
// app's onResend runs the button is busy (a spinner after 0.3 s); when it
// resolves, the countdown starts again and screen readers hear "A new code
// is on its way". A rejection keeps the button, so the user can try again
// (show the error with notify.failed in onResend, or pass onError).
//
//   <ResendCode seconds={60} onResend={() => api.sendCode(email)} />
//
// Its looks are the `sanResendCode` slot recipe.

export const resendCodeTexts = {
  prompt: 'resend.prompt',
  wait: 'resend.in',
  action: 'resend.action',
  sending: 'resend.sending',
  sent: 'resend.sent',
} as const satisfies Record<string, KitKey>;
export type ResendCodeTranslations = Translations<keyof typeof resendCodeTexts>;

export interface ResendCodeProps extends Omit<HTMLChakraProps<'div'>, 'children' | 'onError'> {
  // seconds is the wait after each send (default 60).
  seconds?: number;
  // initialSeconds is the wait when it first shows (default `seconds`: the
  // code was just sent); 0 shows the button at once.
  initialSeconds?: number;
  onResend(): unknown;
  onError?(error: unknown): void;
  translations?: ResendCodeTranslations;
  ref?: Ref<HTMLDivElement>;
}

export function ResendCode({
  seconds = 60,
  initialSeconds,
  onResend,
  onError,
  translations,
  css,
  ...rest
}: ResendCodeProps) {
  const texts = useTexts(resendCodeTexts, translations);
  const styles = useSlotStyles<typeof resendCodeRecipe>('sanResendCode');
  const [until, setUntil] = useState(() => Date.now() + (initialSeconds ?? seconds) * 1000);
  const [now, setNow] = useState(() => Date.now());
  const [sent, setSent] = useState(0);
  const action = useBusyAction(onResend);
  const spinner = useLoadingState(action.busy);
  const left = secondsLeft(until, now);

  useEffect(() => {
    if (left <= 0) return;
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, [left > 0, until]);

  const resend = async () => {
    const result = await action.run();
    if (result.status === 'done') {
      const at = Date.now();
      setNow(at);
      setUntil(at + seconds * 1000);
      setSent((n) => n + 1);
    } else if (result.status === 'failed') {
      if (onError) onError(result.error);
      else throw result.error;
    }
  };

  return (
    <chakra.div css={[styles.root, css]} data-testid="resend-code" {...rest}>
      <chakra.span>{texts.text('prompt')}</chakra.span>{' '}
      {left > 0 ? (
        <chakra.span css={styles.wait}>{texts.text('wait', { time: formatCountdown(left) })}</chakra.span>
      ) : (
        <Button
          variant="plain"
          size="sm"
          loading={spinner.show}
          disabled={action.busy}
          aria-busy={action.busy || undefined}
          aria-label={spinner.show ? texts.text('sending') : undefined}
          onClick={resend}
          css={styles.action}
        >
          {texts.text('action')}
        </Button>
      )}
      <VisuallyHidden aria-live="polite">{sent > 0 ? texts.text('sent') : ''}</VisuallyHidden>
    </chakra.div>
  );
}
