import { Checkbox, Field, Flex, Input, InputGroup, Link } from '@chakra-ui/react';
import {
  AuthLayout,
  BusyButton,
  FormAlert,
  GoogleSignIn,
  icons,
  notify,
  PasswordInput,
  SanForm,
  SanIcon,
  useT,
} from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import { AppLogo, DEMO_EMAIL, DEMO_GOOGLE_CLIENT_ID, demoLink, useFakeServer } from '../auth';

// The login page. Try any password for the wrong-password state (the demo
// password is Demo1234), or an email starting with "offline" for a failed
// request (an error toast with "Try again", the form unlocks).
//
// While the request runs the form is locked and the button shows only a
// spinner (SanForm + BusyButton). Wrong credentials are an answer, not a
// failure: they show in a FormAlert, the password is marked, and the focus
// moves to it.
//
// Google's button sits under the main button, after "or". With no client ID
// it is not there at all, and where Google's script cannot load it hides
// itself. The app's server verifies the ID token.
export default function AuthLogin() {
  const { t, n } = useT();
  const { fakeRequest, fakeSignIn } = useFakeServer();
  const [error, setError] = useState<string | null>(null);

  const signIn = async ({ data }: { data: FormData }) => {
    setError(null);
    const result = await fakeSignIn(String(data.get('email')), String(data.get('password')));
    if (result.ok) notify(t('auth.signIn'), 'success');
    else setError(n('auth.wrongCredentialsTries', result.triesLeft, { minutes: 15 }));
  };

  return (
    <AuthLayout
      logo={<AppLogo />}
      title={t('auth.signIn')}
      subtitle={t('auth.signInSubtitle')}
      footer={
        <>
          {t('auth.noAccount')} <Link {...demoLink}>{t('auth.register')}</Link>
        </>
      }
    >
      <SanForm onSubmit={signIn} noValidate>
        {error && <FormAlert>{error}</FormAlert>}
        <Field.Root required>
          <Field.Label>{t('auth.email')}</Field.Label>
          <InputGroup startElement={<SanIcon name="email" color="ink.muted" />}>
            <Input
              name="email"
              type="email"
              size="lg"
              autoComplete="username"
              placeholder={t('auth.emailPlaceholder')}
              defaultValue={DEMO_EMAIL}
            />
          </InputGroup>
        </Field.Root>
        <Field.Root required invalid={error !== null}>
          <Field.Label>{t('auth.password')}</Field.Label>
          <PasswordInput name="password" autoComplete="current-password" placeholder={t('auth.passwordPlaceholder')} />
          <Field.ErrorText>{t('auth.wrongPassword')}</Field.ErrorText>
        </Field.Root>
        <Flex justify="space-between" align="center" gap="3" wrap="wrap">
          <Checkbox.Root colorPalette="brand" name="remember" defaultChecked minH="11">
            <Checkbox.HiddenInput />
            <Checkbox.Control />
            <Checkbox.Label>{t('auth.remember')}</Checkbox.Label>
          </Checkbox.Root>
          <Link {...demoLink} color="brand.fg" fontWeight="semibold" textStyle="sm" minH="11">
            {t('auth.forgot')}
          </Link>
        </Flex>
        <BusyButton type="submit" colorPalette="brand" size="lg" busyLabel={t('auth.checking')}>
          <icons.signIn /> {t('auth.signIn')}
        </BusyButton>
      </SanForm>
      <GoogleSignIn
        clientId={DEMO_GOOGLE_CLIENT_ID}
        onCredential={async (idToken) => {
          await fakeRequest(); // the app's server verifies idToken and signs in
          notify(t('auth.signIn'), 'success', idToken.slice(0, 12));
        }}
      />
    </AuthLayout>
  );
}
