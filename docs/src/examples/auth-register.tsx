import { Field, Input, InputGroup, Link } from '@chakra-ui/react';
import {
  AuthLayout,
  BusyButton,
  FormErrorFocus,
  GoogleSignIn,
  notify,
  passesPasswordRules,
  PasswordInput,
  SanForm,
  SanIcon,
  TermsCheckbox,
  useT,
} from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import { DEMO_GOOGLE_CLIENT_ID, DEMO_PRIVACY, DEMO_TERMS, demoLink, useFakeServer } from '../auth';

// The register page: name, email, a new password with the strength bar and
// the rule checklist, the terms box and one Register button; Google under
// it. The app checks the fields itself (noValidate): a missing field is
// marked with its message and the focus moves to the first one.
type Problem = 'name' | 'email' | 'password' | 'terms';

export default function AuthRegister() {
  const { t } = useT();
  const { fakeRequest } = useFakeServer();
  const [problems, setProblems] = useState<Problem[]>([]);
  const [agreed, setAgreed] = useState(false);
  const has = (p: Problem) => problems.includes(p);

  const register = async ({ data }: { data: FormData }) => {
    const email = String(data.get('email') ?? '').trim();
    const found: Problem[] = [];
    if (String(data.get('name') ?? '').trim() === '') found.push('name');
    if (!/^\S+@\S+\.\S+$/.test(email)) found.push('email');
    if (!passesPasswordRules(String(data.get('password') ?? ''))) found.push('password');
    if (!agreed) found.push('terms');
    setProblems(found);
    if (found.length > 0) return;
    await fakeRequest(email);
    notify(t('auth.register'), 'success');
  };

  return (
    <AuthLayout
      onBack={() => {}}
      title={t('auth.register')}
      subtitle={t('auth.registerSubtitle')}
      footer={
        <>
          {t('auth.haveAccount')} <Link {...demoLink}>{t('auth.signIn')}</Link>
        </>
      }
    >
      <SanForm onSubmit={register} noValidate>
        <FormErrorFocus errorKey={problems.join()} />
        <Field.Root required invalid={has('name')}>
          <Field.Label>{t('auth.name')}</Field.Label>
          <InputGroup startElement={<SanIcon name="user" color="ink.muted" />}>
            <Input name="name" size="lg" autoComplete="name" />
          </InputGroup>
          <Field.ErrorText>{t('auth.required')}</Field.ErrorText>
        </Field.Root>
        <Field.Root required invalid={has('email')}>
          <Field.Label>{t('auth.email')}</Field.Label>
          <InputGroup startElement={<SanIcon name="email" color="ink.muted" />}>
            <Input name="email" type="email" size="lg" autoComplete="email" placeholder={t('auth.emailPlaceholder')} />
          </InputGroup>
          <Field.ErrorText>{t('auth.emailInvalid')}</Field.ErrorText>
        </Field.Root>
        <Field.Root required invalid={has('password')}>
          <Field.Label>{t('auth.password')}</Field.Label>
          <PasswordInput name="password" autoComplete="new-password" strength rules />
          <Field.ErrorText>{t('auth.passwordRulesUnmet')}</Field.ErrorText>
        </Field.Root>
        <Field.Root invalid={has('terms')}>
          <TermsCheckbox
            name="terms"
            termsHref={DEMO_TERMS}
            privacyHref={DEMO_PRIVACY}
            checked={agreed}
            onCheckedChange={({ checked }) => setAgreed(checked)}
          />
          <Field.ErrorText>{t('terms.required')}</Field.ErrorText>
        </Field.Root>
        <BusyButton type="submit" colorPalette="brand" size="lg" busyLabel={t('auth.registering')}>
          {t('auth.register')}
        </BusyButton>
      </SanForm>
      <GoogleSignIn clientId={DEMO_GOOGLE_CLIENT_ID} onCredential={() => fakeRequest()} />
    </AuthLayout>
  );
}
