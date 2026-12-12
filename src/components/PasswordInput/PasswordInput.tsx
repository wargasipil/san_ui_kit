import { IconButton, Input, InputGroup, type InputProps, chakra, useFieldContext } from '@chakra-ui/react';
import { type ChangeEvent, type Ref, useId, useState } from 'react';
import { icons } from '../../icons';
import { useTexts } from '../../i18n/context';
import { useSlotStyles } from '../../theme/recipe';
import { RuleList } from './parts/RuleList';
import { StrengthMeter } from './parts/StrengthMeter';
import type { passwordInputRecipe } from './PasswordInput.recipe';
import { checkPasswordRules, defaultPasswordRules, type PasswordRule, passwordStrength } from './strength';
import { passwordInputTexts, type PasswordInputTranslations } from './texts';

// PasswordInput is a password field with a lock icon and an eye button that
// shows or hides what was typed (its label says which: "Show password" /
// "Hide password"). For a new password it can add a strength bar (four
// segments: red weak, orange fair, green strong) and a live checklist of the
// app's rules (default: at least 8 characters, a number, a capital letter).
//
//   <Field.Root invalid={!!error}>
//     <Field.Label>Password</Field.Label>
//     <PasswordInput name="password" autoComplete="current-password" />
//     <Field.ErrorText>{error}</Field.ErrorText>
//   </Field.Root>
//
//   <PasswordInput name="password" autoComplete="new-password" strength rules />
//
// Inside Chakra's Field it takes the field's label, invalid state and error
// text (the checklist is added to aria-describedby). It is 44 px high, and so
// is the eye button. Its looks are the `sanPasswordInput` slot recipe.

export interface PasswordInputProps extends Omit<InputProps, 'type' | 'value' | 'defaultValue' | 'size'> {
  value?: string;
  defaultValue?: string;
  onValueChange?(details: { value: string }): void;
  // visible / defaultVisible / onVisibleChange control the eye button.
  visible?: boolean;
  defaultVisible?: boolean;
  onVisibleChange?(details: { visible: boolean }): void;
  // strength adds the strength bar and its word under the field.
  strength?: boolean;
  // rules adds the checklist: true for the default rules, or the app's own.
  rules?: boolean | readonly PasswordRule[];
  size?: 'md' | 'lg';
  translations?: PasswordInputTranslations;
  ref?: Ref<HTMLInputElement>;
}

export function PasswordInput({
  value: valueProp,
  defaultValue,
  onValueChange,
  visible: visibleProp,
  defaultVisible = false,
  onVisibleChange,
  strength,
  rules,
  size = 'lg',
  onChange,
  translations,
  css,
  ...rest
}: PasswordInputProps) {
  const texts = useTexts(passwordInputTexts, translations);
  const styles = useSlotStyles<typeof passwordInputRecipe>('sanPasswordInput');
  const field = useFieldContext();
  const rulesId = useId();
  const [own, setOwn] = useState(defaultValue ?? '');
  const [ownVisible, setOwnVisible] = useState(defaultVisible);
  const value = valueProp ?? own;
  const visible = visibleProp ?? ownVisible;
  const ruleList = rules === true ? defaultPasswordRules : rules || undefined;
  const describedBy = [field?.ariaDescribedby, ruleList ? rulesId : undefined].filter(Boolean).join(' ') || undefined;

  const change = (event: ChangeEvent<HTMLInputElement>) => {
    if (valueProp === undefined) setOwn(event.target.value);
    onValueChange?.({ value: event.target.value });
    onChange?.(event);
  };
  const toggle = () => {
    if (visibleProp === undefined) setOwnVisible(!visible);
    onVisibleChange?.({ visible: !visible });
  };

  return (
    <chakra.div css={[styles.root, css]} data-testid="password-input">
      <InputGroup
        startElement={<icons.password />}
        startElementProps={{ css: styles.icon }}
        endElement={
          <IconButton
            type="button"
            variant="ghost"
            size="sm"
            aria-label={texts.text(visible ? 'hide' : 'show')}
            aria-controls={field?.ids.control}
            onClick={toggle}
            disabled={field?.disabled}
            css={styles.toggle}
          >
            {visible ? <icons.hidePassword /> : <icons.showPassword />}
          </IconButton>
        }
        endElementProps={{ css: styles.end }}
      >
        <Input
          type={visible ? 'text' : 'password'}
          size={size}
          value={value}
          onChange={change}
          aria-describedby={describedBy}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          css={styles.input}
          {...rest}
        />
      </InputGroup>
      {strength && <StrengthMeter strength={passwordStrength(value)} texts={texts} styles={styles} />}
      {ruleList && <RuleList id={rulesId} results={checkPasswordRules(value, ruleList)} texts={texts} styles={styles} />}
    </chakra.div>
  );
}
