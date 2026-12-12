import { type RefObject, useEffect, useRef, useState } from 'react';
import { type GoogleButtonOptions, googleButtonWidth, loadGoogleIdentity } from './google';

// useGoogleButton loads GIS (only when there is a client ID) and draws
// Google's own button into `box`, again whenever the language, the colour
// mode or the button text changes. It says where it is: 'off' (no client
// ID), 'loading', 'ready' or 'unavailable' (the script failed or was
// blocked; onUnavailable is told once per failure).

export type GoogleButtonState = 'off' | 'loading' | 'ready' | 'unavailable';

export interface GoogleButtonSetup {
  clientId: string | undefined;
  box: RefObject<HTMLElement | null>;
  text: GoogleButtonOptions['text'];
  lang: string;
  mode: 'light' | 'dark';
  oneTap: boolean;
  scriptSrc: string | undefined;
  timeoutMs: number | undefined;
  onCredential(idToken: string): void;
  onUnavailable?(error: Error): void;
}

export function useGoogleButton(setup: GoogleButtonSetup): GoogleButtonState {
  const { clientId, box, text, lang, mode, oneTap, scriptSrc, timeoutMs } = setup;
  const [state, setState] = useState<GoogleButtonState>(clientId ? 'loading' : 'off');
  const latest = useRef(setup);
  latest.current = setup;
  const prompted = useRef(false);

  useEffect(() => {
    if (!clientId) {
      setState('off');
      return;
    }
    let cancelled = false;
    setState((s) => (s === 'ready' ? s : 'loading'));
    loadGoogleIdentity(scriptSrc, timeoutMs).then(
      (id) => {
        const el = box.current;
        if (cancelled || !el) return;
        id.initialize({
          client_id: clientId,
          callback: (response) => latest.current.onCredential(response.credential),
          ux_mode: 'popup',
        });
        el.replaceChildren();
        id.renderButton(el, {
          type: 'standard',
          theme: mode === 'dark' ? 'filled_black' : 'outline',
          size: 'large',
          text,
          shape: 'pill',
          width: googleButtonWidth(el.clientWidth),
          locale: lang,
        });
        setState('ready');
        if (oneTap && !prompted.current) {
          prompted.current = true;
          id.prompt();
        }
      },
      (error: Error) => {
        if (cancelled) return;
        setState('unavailable');
        latest.current.onUnavailable?.(error);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [clientId, box, text, lang, mode, oneTap, scriptSrc, timeoutMs]);

  return state;
}
