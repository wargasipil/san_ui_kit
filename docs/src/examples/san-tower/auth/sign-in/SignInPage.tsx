import { Checkbox, Field, Flex, Input, InputGroup, Link, Text } from '@chakra-ui/react';
import {
  AuthLayout,
  BusyButton,
  FormAlert,
  icons,
  notify,
  PasswordInput,
  SanForm,
  SanIcon,
  useT,
} from '@wargasipil/san-ui-kit';
import { type MouseEvent, useState } from 'react';
import { AppIcon } from '../../shared/AppIcon';
import type { SignInKey } from './messages';
import { signIn } from './signIn';

// The sign-in page: no app shell, a centred card on desktop and the same
// content full width on phones, the theme and language switches at the top
// right (AuthLayout). While the request runs the form is locked and the
// button shows only a spinner. Wrong credentials show in a FormAlert, the
// password field is marked and gets the focus. An app with a Google client ID
// adds GoogleSignIn under the button.
export default function SignInPage() {
  const { t, n } = useT<SignInKey>();
  const [error, setError] = useState<string | null>(null);

  const submit = async ({ data }: { data: FormData }) => {
    setError(null);
    const email = String(data.get('email'));
    const result = await signIn(email, String(data.get('password')));
    if (result.ok) notify(t('signin.welcome', { email }), 'success');
    else setError(n('auth.wrongCredentialsTries', result.triesLeft, { minutes: 15 }));
  };

  // In an app these are links to the register and forgot-password pages.
  const soon = (key: SignInKey) => (e: MouseEvent) => {
    e.preventDefault();
    notify(t(key), 'info');
  };

  return (
    <AuthLayout
      logo={<AppIcon />}
      title={t('auth.signIn')}
      subtitle={t('auth.signInSubtitle')}
      footer={
        <>
          {t('auth.noAccount')}{' '}
          <Link href="#" onClick={soon('signin.registerSoon')}>
            {t('auth.register')}
          </Link>
        </>
      }
    >
      <SanForm onSubmit={submit} noValidate>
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
              defaultValue="san@example.com"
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
          <Link
            href="#"
            onClick={soon('signin.forgotSoon')}
            color="brand.fg"
            fontWeight="semibold"
            textStyle="sm"
            minH="11"
          >
            {t('auth.forgot')}
          </Link>
        </Flex>
        <BusyButton type="submit" colorPalette="brand" size="lg" busyLabel={t('auth.checking')}>
          <icons.signIn /> {t('auth.signIn')}
        </BusyButton>
        <Text fontSize="xs" color="ink.muted" textAlign="center">
          {t('signin.hint')}
        </Text>
      </SanForm>
    </AuthLayout>
  );
}
