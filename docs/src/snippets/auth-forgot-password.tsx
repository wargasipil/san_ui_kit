import { Field, Input, InputGroup, Link } from '@chakra-ui/react';
import {
  AuthLayout,
  BusyButton,
  CodeInput,
  FormAlert,
  FormErrorFocus,
  icons,
  isCodeComplete,
  maskEmail,
  notify,
  passesPasswordRules,
  PasswordInput,
  ResendCode,
  SanForm,
  SanIcon,
  StepBar,
  useT,
} from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import { DEMO_CODE, DEMO_EMAIL, demoLink, useFakeServer } from '../auth';

// Forgot password in three steps with a step bar: (1) the email -> "Send
// code"; (2) "Check your email": the 6-digit code (the demo code is 482915;
// pasting fills every box), Continue once complete, a resend countdown;
// (3) the new password twice with the strength bar, and a note that other
// devices get signed out.
export default function AuthForgotPassword() {
  const { t } = useT();
  const { fakeRequest } = useFakeServer();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [code, setCode] = useState('');
  const [wrong, setWrong] = useState<string | undefined>();

  const sendCode = async ({ data }: { data: FormData }) => {
    const value = String(data.get('email') ?? '').trim();
    setWrong(/^\S+@\S+\.\S+$/.test(value) ? undefined : 'email');
    if (!/^\S+@\S+\.\S+$/.test(value)) return;
    await fakeRequest(value);
    setEmail(value);
    setCode('');
    setStep(2);
  };
  const checkCode = async () => {
    await fakeRequest();
    setWrong(code === DEMO_CODE ? undefined : 'code');
    if (code === DEMO_CODE) setStep(3);
  };
  const save = async ({ data }: { data: FormData }) => {
    const password = String(data.get('password') ?? '');
    const problem = !passesPasswordRules(password) ? 'password' : password !== data.get('repeat') ? 'repeat' : undefined;
    setWrong(problem);
    if (problem) return;
    await fakeRequest();
    notify(t('auth.passwordSaved'), 'success');
    setStep(1);
  };
  const back = () => {
    setWrong(undefined);
    setStep(step === 3 ? 2 : 1);
  };

  const frame = { onBack: step === 1 ? undefined : back, progress: <StepBar count={3} value={step} /> };
  const toSignIn = <Link {...demoLink}>{t('auth.backToSignIn')}</Link>;

  if (step === 1) {
    return (
      <AuthLayout {...frame} title={t('auth.forgotTitle')} subtitle={t('auth.forgotSubtitle')} footer={toSignIn}>
        <SanForm onSubmit={sendCode} noValidate>
          <FormErrorFocus errorKey={wrong} />
          <Field.Root required invalid={wrong === 'email'}>
            <Field.Label>{t('auth.email')}</Field.Label>
            <InputGroup startElement={<SanIcon name="email" color="ink.muted" />}>
              <Input name="email" type="email" size="lg" autoComplete="email" defaultValue={email} />
            </InputGroup>
            <Field.ErrorText>{t('auth.emailInvalid')}</Field.ErrorText>
          </Field.Root>
          <BusyButton type="submit" colorPalette="brand" size="lg" busyLabel={t('auth.sending')}>
            {t('auth.sendCode')}
          </BusyButton>
        </SanForm>
      </AuthLayout>
    );
  }

  if (step === 2) {
    return (
      <AuthLayout
        {...frame}
        icon={<icons.email />}
        title={t('auth.checkEmail')}
        subtitle={t('auth.codeSent', { email: maskEmail(email), minutes: 10 })}
        footer={
          <Link {...demoLink} onClick={(e) => (e.preventDefault(), back())}>
            {t('auth.changeEmail')}
          </Link>
        }
      >
        <SanForm onSubmit={checkCode}>
          {wrong === 'code' && <FormAlert>{t('auth.codeWrong')}</FormAlert>}
          <Field.Root invalid={wrong === 'code'}>
            <Field.Label srOnly>{t('auth.code')}</Field.Label>
            <CodeInput name="code" value={code} onValueChange={({ value }) => setCode(value)} autoFocus />
          </Field.Root>
          <BusyButton
            type="submit"
            colorPalette="brand"
            size="lg"
            disabled={!isCodeComplete(code, 6)}
            busyLabel={t('auth.checking')}
          >
            {t('auth.continue')}
          </BusyButton>
          <ResendCode seconds={42} onResend={() => fakeRequest(email)} />
        </SanForm>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout {...frame} title={t('auth.newPasswordTitle')} subtitle={t('auth.newPasswordSubtitle')} footer={toSignIn}>
      <SanForm onSubmit={save} noValidate>
        <FormErrorFocus errorKey={wrong} />
        <Field.Root required invalid={wrong === 'password'}>
          <Field.Label>{t('auth.newPassword')}</Field.Label>
          <PasswordInput name="password" autoComplete="new-password" strength />
          <Field.ErrorText>{t('auth.passwordRulesUnmet')}</Field.ErrorText>
        </Field.Root>
        <Field.Root required invalid={wrong === 'repeat'}>
          <Field.Label>{t('auth.repeatPassword')}</Field.Label>
          <PasswordInput name="repeat" autoComplete="new-password" />
          <Field.ErrorText>{t('auth.passwordsDiffer')}</Field.ErrorText>
        </Field.Root>
        <BusyButton type="submit" colorPalette="brand" size="lg" busyLabel={t('auth.saving')}>
          {t('auth.savePassword')}
        </BusyButton>
        <FormAlert status="info">{t('auth.signOutOthers')}</FormAlert>
      </SanForm>
    </AuthLayout>
  );
}
