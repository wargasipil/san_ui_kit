import { Checkbox, type CheckboxRootProps, Link } from '@chakra-ui/react';
import { Fragment, type ReactNode, type Ref } from 'react';
import { type Translations, useTexts } from '../../i18n/context';
import type { KitKey } from '../../i18n/translate';
import { useSlotStyles } from '../../theme/recipe';
import { fillParts } from './fillParts';
import type { termsCheckboxRecipe } from './TermsCheckbox.recipe';

// TermsCheckbox is the "I agree to the Terms and Privacy" box of a sign-up
// form, with both words as links to the app's pages (opened in a new tab, so
// the form keeps what was typed). The whole row is at least 44 px high.
//
//   <Field.Root invalid={!agreed && tried}>
//     <TermsCheckbox name="terms" termsHref="/terms" privacyHref="/privacy"
//       checked={agreed} onCheckedChange={({ checked }) => setAgreed(checked)} />
//     <Field.ErrorText>Agree to the terms to continue</Field.ErrorText>
//   </Field.Root>
//
// Its looks are Chakra's checkbox plus the `sanTermsCheckbox` slot recipe.

export const termsCheckboxTexts = {
  agree: 'terms.agree',
  agreeTermsOnly: 'terms.agreeTermsOnly',
  terms: 'terms.terms',
  privacy: 'terms.privacy',
} as const satisfies Record<string, KitKey>;
export type TermsCheckboxTranslations = Translations<keyof typeof termsCheckboxTexts>;

export interface TermsCheckboxProps extends Omit<CheckboxRootProps, 'checked' | 'defaultChecked' | 'onCheckedChange' | 'children'> {
  termsHref: string;
  privacyHref?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?(details: { checked: boolean }): void;
  // children replaces the whole sentence (an app with other documents).
  children?: ReactNode;
  translations?: TermsCheckboxTranslations;
  ref?: Ref<HTMLLabelElement>;
}

export function TermsCheckbox({
  termsHref,
  privacyHref,
  checked,
  defaultChecked,
  onCheckedChange,
  children,
  translations,
  css,
  ...rest
}: TermsCheckboxProps) {
  const texts = useTexts(termsCheckboxTexts, translations);
  const styles = useSlotStyles<typeof termsCheckboxRecipe>('sanTermsCheckbox');
  const link = (href: string, label: string) => (
    <Link href={href} target="_blank" rel="noreferrer" css={styles.link}>
      {label}
    </Link>
  );
  const sentence = texts.text(privacyHref ? 'agree' : 'agreeTermsOnly');
  const parts = fillParts<ReactNode>(sentence, {
    terms: link(termsHref, texts.text('terms')),
    privacy: privacyHref ? link(privacyHref, texts.text('privacy')) : null,
  });
  return (
    <Checkbox.Root
      colorPalette="brand"
      checked={checked}
      defaultChecked={defaultChecked}
      onCheckedChange={(e) => onCheckedChange?.({ checked: e.checked === true })}
      css={[styles.root, css]}
      {...rest}
    >
      <Checkbox.HiddenInput />
      <Checkbox.Control css={styles.control} />
      <Checkbox.Label css={styles.label}>
        {children ?? parts.map((part, i) => <Fragment key={i}>{part}</Fragment>)}
      </Checkbox.Label>
    </Checkbox.Root>
  );
}
