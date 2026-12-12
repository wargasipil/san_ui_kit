// Google Identity Services (GIS): the script that draws Google's own
// sign-in button and hands back an ID token. It is the one resource the kit
// loads from another site, and only when an app passes a client ID.
//
// The kit does no backend work: the app's server must verify the ID token
// (signature, audience = the client ID, issuer accounts.google.com, expiry)
// before it trusts the email in it.

export const GOOGLE_SCRIPT_URL = 'https://accounts.google.com/gsi/client';

// GoogleButtonOptions are the options of google.accounts.id.renderButton the kit uses.
export interface GoogleButtonOptions {
  type: 'standard';
  theme: 'outline' | 'filled_black';
  size: 'large';
  text: 'continue_with' | 'signin_with' | 'signup_with';
  shape: 'pill';
  width: number;
  locale: string;
}

// GoogleIdentity is the part of google.accounts.id the kit calls.
export interface GoogleIdentity {
  initialize(options: {
    client_id: string;
    callback: (response: { credential: string }) => void;
    ux_mode?: 'popup';
    use_fedcm_for_prompt?: boolean;
  }): void;
  renderButton(parent: HTMLElement, options: GoogleButtonOptions): void;
  prompt(): void;
  cancel?(): void;
}

type GoogleWindow = { google?: { accounts?: { id?: GoogleIdentity } } };

const loads = new Map<string, Promise<GoogleIdentity>>();

// loadGoogleIdentity adds the GIS script once per URL and resolves with
// google.accounts.id. It rejects when the script fails to load or does not
// arrive within `timeoutMs` (an in-app browser that blocks it often just
// hangs); a later call tries again. When the default script already ran,
// it resolves at once.
export function loadGoogleIdentity(src: string = GOOGLE_SCRIPT_URL, timeoutMs = 10_000): Promise<GoogleIdentity> {
  const ready = () => (window as unknown as GoogleWindow).google?.accounts?.id;
  const existing = loads.get(src);
  if (existing) return existing;
  const done = src === GOOGLE_SCRIPT_URL ? ready() : undefined;
  if (done) return Promise.resolve(done);
  const load = new Promise<GoogleIdentity>((resolve, reject) => {
    const script = document.createElement('script');
    const fail = (message: string) => {
      clearTimeout(timer);
      loads.delete(src);
      script.remove();
      reject(new Error(message));
    };
    const timer = setTimeout(() => fail('Google sign-in did not load in time'), timeoutMs);
    script.src = src;
    script.async = true;
    script.onload = () => {
      clearTimeout(timer);
      const id = ready();
      if (id) resolve(id);
      else fail('Google sign-in loaded without google.accounts.id');
    };
    script.onerror = () => fail('Google sign-in did not load');
    document.head.appendChild(script);
  });
  loads.set(src, load);
  return load;
}

// googleButtonWidth is the width Google's button takes: the form's width,
// within the 200-400 px Google allows.
export function googleButtonWidth(available: number): number {
  return Math.round(Math.max(200, Math.min(400, available || 400)));
}
