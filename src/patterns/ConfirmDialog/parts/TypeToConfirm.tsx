import { chakra, Input } from '@chakra-ui/react';
import { type ReactNode, type Ref, useId } from 'react';
import type { SystemStyleObject } from '@chakra-ui/react';
import { splitAround } from '../typedText';

export interface TypeToConfirmProps {
  // text is the word the user must type (a shop's name).
  text: string;
  // label is the line above the field: a text with one {text} placeholder,
  // where the word shows in bold, or any node.
  label: ReactNode;
  value: string;
  onChange(value: string): void;
  // onEnter runs on Enter (the dialog confirms when the text matches).
  onEnter(): void;
  disabled?: boolean;
  styles: Record<'typeField' | 'typeLabel' | 'typeInput', SystemStyleObject>;
  inputRef?: Ref<HTMLInputElement>;
}

// TypeToConfirm is the field of a type-to-confirm dialog, under its
// description: "Type Apotek Sehat to continue" and an empty input. The
// dialog keeps its confirm button disabled until the field matches.
export function TypeToConfirm({ text, label, value, onChange, onEnter, disabled, styles, inputRef }: TypeToConfirmProps) {
  const id = useId();
  const [before, after] = typeof label === 'string' ? splitAround(label) : [null, null];
  return (
    <chakra.div css={styles.typeField} data-testid="confirm-type-field">
      <chakra.label htmlFor={id} css={styles.typeLabel}>
        {before === null ? (
          label
        ) : (
          <>
            {before}
            <strong>{text}</strong>
            {after}
          </>
        )}
      </chakra.label>
      <Input
        id={id}
        ref={inputRef}
        css={styles.typeInput}
        value={value}
        disabled={disabled}
        autoComplete="off"
        spellCheck={false}
        onChange={(e) => onChange(e.currentTarget.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            onEnter();
          }
        }}
        data-testid="confirm-type-input"
      />
    </chakra.div>
  );
}
