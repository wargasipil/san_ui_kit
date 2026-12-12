import { chakra, type HTMLChakraProps, Spinner, VisuallyHidden } from '@chakra-ui/react';
import { type ReactNode, type Ref, useRef, useState } from 'react';
import { FormAlert } from '../../components/FormAlert';
import { type Translations, useT, useTexts } from '../../i18n/context';
import type { KitKey } from '../../i18n/translate';
import { useBusyAction, useLoadingState } from '../../loading';
import { useColorMode } from '../../theme/colorModeContext';
import { useSlotStyles } from '../../theme/recipe';
import type { GoogleButtonOptions } from './google';
import type { googleSignInRecipe } from './GoogleSignIn.recipe';
import { OrDivider } from './parts/OrDivider';
import { useGoogleButton } from './useGoogleButton';

// GoogleSignIn is "Continue with Google" for the sign-in and register
// pages: an "or" divider, then Google's own button (drawn by Google Identity
// Services, in Google's colours and logo, in the kit's language, outline in
// light mode and filled black in dark mode). Put it under the form's main
// button.
//
//   <GoogleSignIn clientId={config.googleClientId} onCredential={(idToken) => api.signInWithGoogle(idToken)} />
//
// - No clientId: nothing renders and Google's script is never loaded.
// - onCredential gets Google's ID token; the app's server verifies it and
//   signs in (or, for an unknown account, the app shows GoogleNewcomer).
//   While its promise runs, a spinner stands where the button was; when it
//   rejects, a FormAlert says it did not work (or shows `error`).
// - When the script fails or is blocked (the in-app browsers of some social
//   apps), the button and its divider hide themselves and onUnavailable is
//   called; email and password keep working.
// - children are the app's other ways in (a WhatsApp code button), shown
//   under Google's button, with the divider even when Google is unavailable.
//
// Its looks are the `sanGoogleSignIn` slot recipe.

export const googleSignInTexts = {
  or: 'auth.or',
  busy: 'google.busy',
  failed: 'google.failed',
} as const satisfies Record<string, KitKey>;
export type GoogleSignInTranslations = Translations<keyof typeof googleSignInTexts>;

export interface GoogleSignInProps extends Omit<HTMLChakraProps<'div'>, 'onError'> {
  // clientId is the app's OAuth client ID; empty or missing turns Google off.
  clientId?: string;
  onCredential(idToken: string): unknown;
  // text is the button's wording (default continue_with).
  text?: GoogleButtonOptions['text'];
  // oneTap also shows Google's One Tap prompt (default off).
  oneTap?: boolean;
  // divider shows the "or" line above (default true).
  divider?: boolean;
  // error is the app's own message (for example "This account is blocked").
  error?: string;
  onUnavailable?(error: Error): void;
  // scriptSrc replaces Google's script URL (a test stub, a proxy).
  scriptSrc?: string;
  // loadTimeoutMs is how long to wait for the script (default 10 s).
  loadTimeoutMs?: number;
  children?: ReactNode;
  translations?: GoogleSignInTranslations;
  ref?: Ref<HTMLDivElement>;
}

export function GoogleSignIn({
  clientId,
  onCredential,
  text = 'continue_with',
  oneTap = false,
  divider = true,
  error,
  onUnavailable,
  scriptSrc,
  loadTimeoutMs,
  children,
  translations,
  css,
  ...rest
}: GoogleSignInProps) {
  const texts = useTexts(googleSignInTexts, translations);
  const styles = useSlotStyles<typeof googleSignInRecipe>('sanGoogleSignIn');
  const { lang } = useT();
  const { mode } = useColorMode();
  const box = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const action = useBusyAction(onCredential);
  const spinner = useLoadingState(action.busy);
  const state = useGoogleButton({
    clientId: clientId || undefined,
    box,
    text,
    lang,
    mode,
    oneTap,
    scriptSrc,
    timeoutMs: loadTimeoutMs,
    onCredential: (idToken) => {
      setFailed(false);
      void action.run(idToken).then((result) => setFailed(result.status === 'failed'));
    },
    onUnavailable,
  });
  const google = state === 'loading' || state === 'ready';
  if (!google && !children) return null;
  const message = error ?? (failed ? texts.text('failed') : undefined);

  return (
    <chakra.div css={[styles.root, css]} data-testid="google-sign-in" data-state={state} {...rest}>
      {divider && <OrDivider label={texts.text('or')} styles={styles} />}
      {google && message && <FormAlert>{message}</FormAlert>}
      {google && (
        <chakra.div css={styles.slot} aria-busy={action.busy || undefined}>
          <chakra.div ref={box} css={styles.button} data-busy={action.busy ? '' : undefined} data-testid="google-button" />
          {action.busy && (
            <chakra.div css={styles.busy} role="status">
              {spinner.show && <Spinner size="sm" color="brand.fg" />}
              <VisuallyHidden>{texts.text('busy')}</VisuallyHidden>
            </chakra.div>
          )}
        </chakra.div>
      )}
      {children}
    </chakra.div>
  );
}
