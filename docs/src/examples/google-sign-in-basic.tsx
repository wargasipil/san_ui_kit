import { Button, Stack } from '@chakra-ui/react';
import { GoogleSignIn, notify, useT } from '@wargasipil/san-ui-kit';
import { DEMO_GOOGLE_CLIENT_ID } from '../auth';
import type { DemoKey } from '../demoMessages';

// Google's own button with the "or" divider, as it sits under a sign-in
// form. The docs use a placeholder client ID, so Google answers a click with
// an error; an app passes its own. The app's other ways in (here a WhatsApp
// code) go inside, under Google's button.
export default function GoogleSignInBasic() {
  const { t } = useT<DemoKey>();
  return (
    <Stack maxW="sm">
      <GoogleSignIn
        clientId={DEMO_GOOGLE_CLIENT_ID}
        onCredential={async (idToken) => {
          // Send idToken to the app's server, which verifies it (audience =
          // the client ID, issuer accounts.google.com, expiry) and signs in.
          notify(t('demo.google.gotToken'), 'success', `${idToken.slice(0, 16)}…`);
        }}
        onUnavailable={() => notify(t('demo.google.unavailable'), 'info')}
      >
        <Button variant="outline" size="lg">
          {t('demo.google.whatsapp')}
        </Button>
      </GoogleSignIn>
    </Stack>
  );
}
