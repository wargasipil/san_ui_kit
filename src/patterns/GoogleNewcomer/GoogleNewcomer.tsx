import { Button, chakra, Field, Input, InputGroup } from '@chakra-ui/react';
import { type ReactNode, type Ref, useState } from 'react';
import { BusyButton } from '../../components/BusyButton';
import { FormAlert, FormErrorFocus } from '../../components/FormAlert';
import { TermsCheckbox } from '../../components/TermsCheckbox';
import { SanIcon } from '../../icons';
import { type Translations, useTexts } from '../../i18n/context';
import type { KitKey } from '../../i18n/translate';
import { useSlotStyles } from '../../theme/recipe';
import { SanForm, type SanFormProps } from '../SanForm';
import type { googleNewcomerRecipe } from './GoogleNewcomer.recipe';
import { VerifiedEmail } from './parts/VerifiedEmail';

// GoogleNewcomer is the "Complete your account" form, for a Google account
// the app does not know yet (its server answered the ID token with "no
// account"): the email from Google in a locked row, the name from Google
// (editable), the app's own extra fields (children), the terms box and one
// solid "Register" button. No password: the account always signs in with
// Google. "Cancel, use another email" goes back.
//
//   <AuthLayout title={t('google.newcomerTitle')} subtitle={t('google.newcomerSubtitle')} onBack={cancel}>
//     <GoogleNewcomer email={g.email} name={g.name} termsHref="/terms" privacyHref="/privacy"
//       onSubmit={({ name }) => api.registerWithGoogle({ idToken: g.idToken, name })} onCancel={cancel} />
//   </AuthLayout>
//
// Its form is a SanForm: it locks while onSubmit runs and shows the error
// toast when it rejects; a missing name or terms box marks the field and
// moves the focus there. Its looks are the `sanGoogleNewcomer` slot recipe.

export const googleNewcomerTexts = {
  account: 'google.account',
  verified: 'google.verified',
  name: 'auth.name',
  nameHint: 'google.nameHint',
  required: 'auth.required',
  terms: 'terms.required',
  register: 'auth.register',
  registering: 'auth.registering',
  noPassword: 'google.noPassword',
  cancel: 'google.cancel',
} as const satisfies Record<string, KitKey>;
export type GoogleNewcomerTranslations = Translations<keyof typeof googleNewcomerTexts>;

export interface GoogleNewcomerSubmitDetails {
  name: string;
  data: FormData;
}

export interface GoogleNewcomerProps extends Omit<SanFormProps, 'onSubmit' | 'children' | 'translations'> {
  // email and name come from Google's ID token.
  email: string;
  name?: string;
  termsHref: string;
  privacyHref?: string;
  onSubmit(details: GoogleNewcomerSubmitDetails): unknown;
  onCancel?(): void;
  // error is shown in a FormAlert above the form.
  error?: string;
  // children are the app's own fields, after the name.
  children?: ReactNode;
  translations?: GoogleNewcomerTranslations;
  ref?: Ref<HTMLFormElement>;
}

export function GoogleNewcomer({
  email,
  name: googleName = '',
  termsHref,
  privacyHref,
  onSubmit,
  onCancel,
  error,
  children,
  translations,
  css,
  ...rest
}: GoogleNewcomerProps) {
  const texts = useTexts(googleNewcomerTexts, translations);
  const styles = useSlotStyles<typeof googleNewcomerRecipe>('sanGoogleNewcomer');
  const [name, setName] = useState(googleName);
  const [agreed, setAgreed] = useState(false);
  const [tried, setTried] = useState(false);
  const nameMissing = tried && name.trim() === '';
  const termsMissing = tried && !agreed;

  const submit = async ({ data }: { data: FormData }) => {
    setTried(true);
    if (name.trim() === '' || !agreed) return;
    await onSubmit({ name: name.trim(), data });
  };

  return (
    <SanForm noValidate onSubmit={submit} css={[styles.form, css]} data-testid="google-newcomer" {...rest}>
      <FormErrorFocus errorKey={[nameMissing && 'name', termsMissing && 'terms'].filter(Boolean).join()} />
      {error && <FormAlert>{error}</FormAlert>}
      <VerifiedEmail email={email} label={texts.text('account')} verified={texts.text('verified')} styles={styles} />
      <Field.Root required invalid={nameMissing}>
        <Field.Label>{texts.text('name')}</Field.Label>
        <InputGroup startElement={<SanIcon name="user" color="ink.muted" />}>
          <Input name="name" size="lg" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
        </InputGroup>
        {nameMissing ? (
          <Field.ErrorText>{texts.text('required')}</Field.ErrorText>
        ) : (
          <Field.HelperText>{texts.text('nameHint')}</Field.HelperText>
        )}
      </Field.Root>
      {children}
      <Field.Root invalid={termsMissing}>
        <TermsCheckbox
          name="terms"
          termsHref={termsHref}
          privacyHref={privacyHref}
          checked={agreed}
          onCheckedChange={({ checked }) => setAgreed(checked)}
        />
        <Field.ErrorText>{texts.text('terms')}</Field.ErrorText>
      </Field.Root>
      <BusyButton type="submit" colorPalette="brand" size="lg" busyLabel={texts.text('registering')}>
        {texts.text('register')}
      </BusyButton>
      <chakra.p css={styles.note}>{texts.text('noPassword')}</chakra.p>
      {onCancel && (
        <Button type="button" variant="plain" onClick={onCancel} css={styles.cancel}>
          {texts.text('cancel')}
        </Button>
      )}
    </SanForm>
  );
}
