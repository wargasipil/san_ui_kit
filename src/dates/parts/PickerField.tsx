import { chakra, IconButton, Input, InputGroup, useFieldContext } from '@chakra-ui/react';
import { type KeyboardEvent, type Ref, useId } from 'react';
import { icons } from '../../icons';
import type { Texts } from '../../i18n/context';
import { useSlotStyles } from '../../theme/recipe';
import type { pickerFieldRecipe } from '../PickerField.recipe';
import type { PickerTexts } from '../texts';
import type { Typing } from '../useTyping';
import { ResultLine } from './ResultLine';

// PickerField is the field of every picker: the calendar or clock button at
// its start (it opens the picker), the text, which also takes typing, and
// the result line under it. Inside Chakra's Field it takes the field's
// label, invalid state and error text. The input and the button are 44 px high.

export type OpenedBy = 'button' | 'input' | 'key';

export interface PickerFieldProps {
  icon: 'calendar' | 'time';
  openLabel: string;
  typing: Pick<Typing<unknown>, 'text' | 'onTextChange' | 'commit' | 'reset'>;
  // lineValue / thisYear / lineError fill the line under the field.
  lineValue?: string | null;
  thisYear?: boolean;
  lineError?: string | null;
  open: boolean;
  onOpen(by: OpenedBy): void;
  onClose(): void;
  // popupId is the id of the open popup or sheet, for aria-controls.
  popupId: string;
  placeholder: string;
  // label names the input when no Field label does.
  label?: string;
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  id?: string;
  // name / formValue add a hidden input, so the value goes with a plain form submit.
  name?: string;
  formValue?: string;
  inputRef?: Ref<HTMLInputElement>;
  fieldRef?: Ref<HTMLDivElement>;
  texts: Texts<PickerTexts>;
  testId: string;
}

export function PickerField({
  icon,
  openLabel,
  typing,
  lineValue,
  thisYear,
  lineError,
  open,
  onOpen,
  onClose,
  popupId,
  placeholder,
  label,
  disabled,
  readOnly,
  invalid,
  id,
  name,
  formValue,
  inputRef,
  fieldRef,
  texts,
  testId,
}: PickerFieldProps) {
  const styles = useSlotStyles<typeof pickerFieldRecipe>('sanPickerField');
  const field = useFieldContext();
  const lineId = useId();
  const off = disabled || field?.disabled;
  const locked = off || readOnly || field?.readOnly;
  const describedBy = [field?.ariaDescribedby, lineId].filter(Boolean).join(' ');
  const Icon = icon === 'calendar' ? icons.calendar : icons.time;

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      if (typing.commit()) onClose();
    } else if (event.key === 'Escape') {
      typing.reset();
      if (open) {
        event.preventDefault();
        onClose();
      }
    } else if (event.key === 'ArrowDown' && !locked) {
      event.preventDefault();
      onOpen('key');
    }
  };

  return (
    <chakra.div ref={fieldRef} css={styles.field} data-testid={testId}>
      <InputGroup
        css={styles.control}
        startElement={
          <IconButton
            type="button"
            variant="ghost"
            aria-label={openLabel}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls={open ? popupId : undefined}
            disabled={locked}
            css={styles.opener}
            onClick={() => onOpen('button')}
            data-testid={`${testId}-open`}
          >
            <Icon aria-hidden />
          </IconButton>
        }
        startElementProps={{ ps: '0', pointerEvents: 'auto' }}
      >
        <Input
          ref={inputRef}
          id={id}
          size="lg"
          ps="11"
          css={styles.input}
          value={typing.text}
          placeholder={placeholder}
          onChange={(e) => typing.onTextChange(e.target.value)}
          onKeyDown={onKeyDown}
          onBlur={() => typing.commit()}
          onClick={() => !locked && !open && onOpen('input')}
          aria-label={field ? undefined : label}
          aria-describedby={describedBy}
          aria-invalid={invalid || !!lineError || field?.invalid || undefined}
          role="combobox"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={open ? popupId : undefined}
          aria-autocomplete="none"
          autoComplete="off"
          spellCheck={false}
          disabled={off}
          readOnly={readOnly}
        />
      </InputGroup>
      <ResultLine id={lineId} value={lineValue} thisYear={thisYear} error={lineError} texts={texts} styles={styles} />
      {name && <input type="hidden" name={name} value={formValue ?? ''} />}
    </chakra.div>
  );
}
