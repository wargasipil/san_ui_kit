import { Flex } from '@chakra-ui/react';
import { icons, useT } from '@wargasipil/san-ui-kit';
import { type MouseEvent, useMemo } from 'react';
import { sleep } from './data';
import type { DemoKey } from './demoMessages';

// Shared bits of the sign-in examples: the demo app's logo, links that stay
// on the page, and fake servers. Nothing here talks to a real server.

// AppLogo stands for the app's own icon (each app has its own; the kit ships none).
export function AppLogo() {
  return (
    <Flex boxSize="11" rounded="xl" bg="gray.900" color="white" align="center" justify="center" _dark={{ bg: 'gray.700' }}>
      <icons.workflow size={22} aria-hidden />
    </Flex>
  );
}

// demoLink is a link that goes nowhere in the docs (an app links its real pages).
export const demoLink = { href: '#', onClick: (e: MouseEvent) => e.preventDefault() };

export const DEMO_EMAIL = 'san@getresolved.id';
export const DEMO_PASSWORD = 'Demo1234';
export const DEMO_CODE = '482915';
export const DEMO_TERMS = 'https://example.com/terms';
export const DEMO_PRIVACY = 'https://example.com/privacy';

// A placeholder client ID: the docs draw Google's real button, but Google
// refuses it on click. An app passes its own client ID.
export const DEMO_GOOGLE_CLIENT_ID = '000000000000-docs-example.apps.googleusercontent.com';

let tries = 5;

// useFakeServer gives the fake calls. For an "offline@" email they throw a
// failed request (its message in the current language), which the form
// reports with an error toast.
export function useFakeServer() {
  const { t } = useT<DemoKey>();
  return useMemo(() => {
    const serverDown = () => Object.assign(new Error(t('demo.error.noAnswer')), { status: 503 });
    return {
      // fakeSignIn accepts DEMO_PASSWORD; any other password costs a try.
      async fakeSignIn(email: string, password: string): Promise<{ ok: true } | { ok: false; triesLeft: number }> {
        await sleep(900);
        if (email.startsWith('offline')) throw serverDown();
        if (password === DEMO_PASSWORD) return { ok: true };
        tries = Math.max(1, tries - 1);
        return { ok: false, triesLeft: tries };
      },
      // fakeRequest stands for any other call (register, send a code, save).
      async fakeRequest(email = ''): Promise<void> {
        await sleep(900);
        if (email.startsWith('offline')) throw serverDown();
      },
    };
  }, [t]);
}
