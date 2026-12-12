// A stand-in for Google Identity Services in stories and tests: it draws a
// plain "Continue with Google" button and answers a click with a fake ID
// token, so nothing calls Google. Install it before GoogleSignIn mounts; the
// kit's loader then finds window.google and adds no script.

export const STUB_ID_TOKEN = 'stub-id-token';

interface StubOptions {
  callback?: (response: { credential: string }) => void;
}

export function installGoogleStub(token = STUB_ID_TOKEN): void {
  const w = window as unknown as { google?: unknown };
  let options: StubOptions = {};
  w.google = {
    accounts: {
      id: {
        initialize(o: StubOptions) {
          options = o;
        },
        renderButton(el: HTMLElement, o: { theme: string; locale: string; width: number; text: string }) {
          const button = document.createElement('button');
          button.type = 'button';
          button.textContent = o.locale === 'id' ? 'Lanjutkan dengan Google' : 'Continue with Google';
          button.dataset.theme = o.theme;
          button.dataset.text = o.text;
          const dark = o.theme === 'filled_black';
          Object.assign(button.style, {
            width: `${o.width}px`,
            height: '44px',
            borderRadius: '22px',
            border: dark ? '1px solid #8e918f' : '1px solid #747775',
            background: dark ? '#131314' : '#ffffff',
            color: dark ? '#e3e3e3' : '#1f1f1f',
            font: '500 14px system-ui, sans-serif',
            cursor: 'pointer',
          });
          button.onclick = () => options.callback?.({ credential: token });
          el.appendChild(button);
        },
        prompt() {},
        cancel() {},
      },
    },
  };
}
