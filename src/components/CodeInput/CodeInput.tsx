import { PinInput, type PinInputRootProps } from '@chakra-ui/react';
import { type Ref, useState } from 'react';
import { type Translations, useTexts } from '../../i18n/context';
import type { KitKey } from '../../i18n/translate';
import { useFormBusy } from '../../loading';
import { useSlotStyles } from '../../theme/recipe';
import { codeDigits, codeValue, digitBoxes } from './code';
import type { codeInputRecipe } from './CodeInput.recipe';

// CodeInput is the box-per-digit field for a one-time code (the 6-digit code
// of an email or a WhatsApp message). It is Chakra's PinInput set up for codes:
//
// - one box per digit; typing moves to the next box, Backspace on an empty
//   box goes back, the arrow keys move between boxes;
// - pasting a code anywhere fills every box (spaces and dashes are dropped);
// - the phone shows its number keyboard (inputmode numeric) and offers the
//   code from the message (autocomplete one-time-code);
// - every box is labelled ("Digit 2 of 6"), and the boxes lock while the
//   form around them submits.
//
//   <Field.Root invalid={wrong}>
//     <Field.Label>Code from the email</Field.Label>
//     <CodeInput name="code" onValueChange={({ value }) => setCode(value)} onComplete={({ value }) => check(value)} />
//     <Field.ErrorText>Wrong code</Field.ErrorText>
//   </Field.Root>
//
// Its looks are Chakra's pinInput plus the `sanCodeInput` slot recipe.

export const codeInputTexts = { label: 'otp.label', digit: 'otp.digit' } as const satisfies Record<string, KitKey>;
export type CodeInputTranslations = Translations<keyof typeof codeInputTexts>;

export interface CodeInputProps
  extends Omit<
    PinInputRootProps,
    'value' | 'defaultValue' | 'onValueChange' | 'onValueComplete' | 'count' | 'type' | 'otp' | 'translations'
  > {
  // length is the number of digits (default 6).
  length?: number;
  value?: string;
  defaultValue?: string;
  onValueChange?(details: { value: string }): void;
  // onComplete runs when the last box is filled (typed or pasted).
  onComplete?(details: { value: string }): void;
  translations?: CodeInputTranslations;
  ref?: Ref<HTMLDivElement>;
}

export function CodeInput({
  length = 6,
  value,
  defaultValue,
  onValueChange,
  onComplete,
  disabled,
  size = 'xl',
  translations,
  css,
  ...rest
}: CodeInputProps) {
  const texts = useTexts(codeInputTexts, translations);
  const styles = useSlotStyles<typeof codeInputRecipe>('sanCodeInput');
  const busy = useFormBusy();
  // The boxes are kept here (not only in PinInput) so that anything but a
  // digit is dropped, whatever way it arrived (typing, paste, autofill).
  const [own, setOwn] = useState(() => codeDigits(defaultValue, length));
  const boxes = value === undefined ? own : codeDigits(value, length);
  return (
    <PinInput.Root
      otp
      type="numeric"
      placeholder=""
      count={length}
      size={size}
      value={boxes}
      onValueChange={(e) => {
        const next = digitBoxes(e.value, length);
        setOwn(next);
        onValueChange?.({ value: codeValue(next) });
      }}
      onValueComplete={(e) => {
        const next = digitBoxes(e.value, length);
        if (next.every((d) => d !== '')) onComplete?.({ value: codeValue(next) });
      }}
      disabled={disabled || busy}
      translations={{ inputLabel: (index, total) => texts.text('digit', { n: index + 1, total }) }}
      data-testid="code-input"
      css={[styles.root, css]}
      {...rest}
    >
      <PinInput.HiddenInput />
      <PinInput.Control css={styles.control} role="group" aria-label={texts.text('label')}>
        {Array.from({ length }, (_, i) => (
          <PinInput.Input key={i} index={i} css={styles.input} />
        ))}
      </PinInput.Control>
    </PinInput.Root>
  );
}
