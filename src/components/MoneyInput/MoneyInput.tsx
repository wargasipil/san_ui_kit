import { chakra, Input, type InputProps, useControllableState } from '@chakra-ui/react';
import { type ChangeEvent, type Ref, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useT } from '../../i18n/context';
import { useSlotStyles } from '../../theme/recipe';
import { moneyText, parseMoney, reformatMoney } from './money';
import type { moneyInputRecipe } from './MoneyInput.recipe';

// MoneyInput is a field for an amount of money: "Rp" before it, the digits
// grouped as the user types ("12.000.000" in Indonesian, "12,000,000" in
// English), tabular figures, and the caret kept next to the digit it was at.
// Its value is a whole number (or null when empty), never text:
//
//   <Field.Root required>
//     <Field.Label>Amount</Field.Label>
//     <MoneyInput value={amount} onValueChange={({ value }) => setAmount(value)} name="amount" />
//   </Field.Root>
//
// With `name`, a hidden input carries the plain number ("12000000") for a
// form submit (FormDialog's FormData). A Chakra Field around it gives the
// label, required and invalid states. Its looks are the `sanMoneyInput` recipe.

export interface MoneyValueDetails {
  value: number | null;
}

export interface MoneyInputProps
  extends Omit<InputProps, 'value' | 'defaultValue' | 'onChange' | 'type' | 'size' | 'name'> {
  value?: number | null;
  defaultValue?: number | null;
  onValueChange?(details: MoneyValueDetails): void;
  // currency shows before the amount (default "Rp"); null shows none.
  currency?: string | null;
  // allowNegative lets a "-" at the start make the amount negative.
  allowNegative?: boolean;
  // name adds a hidden input with the plain number, for a form submit.
  name?: string;
  size?: 'sm' | 'md' | 'lg';
  ref?: Ref<HTMLInputElement>;
}

export function MoneyInput({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  currency = 'Rp',
  allowNegative = false,
  name,
  size = 'md',
  placeholder,
  css,
  ref,
  ...rest
}: MoneyInputProps) {
  const { lang } = useT();
  const styles = useSlotStyles<typeof moneyInputRecipe>('sanMoneyInput', { size, currency: currency ? 'shown' : 'none' });
  const [value, setValue] = useControllableState<number | null>({
    value: valueProp,
    defaultValue,
    onChange: (v) => onValueChange?.({ value: v }),
  });
  const [text, setText] = useState(() => moneyText(value, lang));
  const input = useRef<HTMLInputElement | null>(null);
  const caret = useRef<number | null>(null);

  // A value set from outside (or a new language) rewrites the text; the
  // user's own typing already matches its value and is left alone (a lone
  // "-" stays while a negative amount is being typed).
  const lastLang = useRef(lang);
  useEffect(() => {
    const langChanged = lastLang.current !== lang;
    lastLang.current = lang;
    setText((current) =>
      !langChanged && parseMoney(current, allowNegative) === value ? current : moneyText(value, lang),
    );
  }, [value, lang, allowNegative]);

  // Put the caret back where reformatting moved it (after React wrote the text).
  useLayoutEffect(() => {
    const el = input.current;
    if (caret.current === null || !el || document.activeElement !== el) return;
    el.setSelectionRange(caret.current, caret.current);
    caret.current = null;
  });

  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    const el = e.target;
    const native = e.nativeEvent as InputEvent;
    const next = reformatMoney(el.value, el.selectionStart ?? el.value.length, lang, {
      allowNegative,
      previous: text,
      inputType: native.inputType,
    });
    caret.current = next.caret;
    setText(next.text);
    if (next.value !== value) setValue(next.value);
  };

  const setRef = useCallback(
    (el: HTMLInputElement | null) => {
      input.current = el;
      if (typeof ref === 'function') ref(el);
      else if (ref) ref.current = el;
    },
    [ref],
  );

  return (
    <chakra.div css={styles.root} data-testid="money-input">
      {currency && (
        <chakra.span css={styles.currency} aria-hidden>
          {currency}
        </chakra.span>
      )}
      <Input
        ref={setRef}
        type="text"
        inputMode={allowNegative ? 'text' : 'numeric'}
        autoComplete="off"
        size={size}
        css={[styles.input, css]}
        value={text}
        placeholder={placeholder ?? '0'}
        onChange={onChange}
        {...rest}
      />
      {name && <input type="hidden" name={name} value={value ?? ''} />}
    </chakra.div>
  );
}
