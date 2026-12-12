import { AuthLayout, GoogleNewcomer, notify, useT } from '@wargasipil/san-ui-kit';
import { DEMO_EMAIL, DEMO_PRIVACY, DEMO_TERMS, useFakeServer } from '../auth';

// "Complete your account": Google answered with an ID token, and the app's
// server said it knows no account for that email. The email comes locked
// (Google verified it), the name is Google's and can change; there is no
// password. The app's own extra fields would go inside GoogleNewcomer.
export default function AuthGoogleNewcomer() {
  const { t } = useT();
  const { fakeRequest } = useFakeServer();
  const cancel = () => notify(t('google.cancel'), 'info');
  return (
    <AuthLayout onBack={cancel} title={t('google.newcomerTitle')} subtitle={t('google.newcomerSubtitle')}>
      <GoogleNewcomer
        email={DEMO_EMAIL}
        name="Santoso Heri"
        termsHref={DEMO_TERMS}
        privacyHref={DEMO_PRIVACY}
        onSubmit={async () => {
          await fakeRequest(); // registerWithGoogle({ idToken, name }) on the app's server
          notify(t('auth.register'), 'success');
        }}
        onCancel={cancel}
      />
    </AuthLayout>
  );
}
