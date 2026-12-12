import { chakra, type HTMLChakraProps, IconButton, useControllableState } from '@chakra-ui/react';
import { type FormEvent, type Ref, useRef, useState } from 'react';
import { icons } from '../../../icons';
import { SearchInput, type SearchValueDetails } from '../../../components/SearchInput';
import { useShell, useStyles } from '../context';

export type SearchDetails = SearchValueDetails;

export interface AppShellSearchProps extends Omit<HTMLChakraProps<'form'>, 'onSubmit' | 'defaultValue'> {
  value?: string;
  defaultValue?: string;
  onValueChange?(details: SearchDetails): void;
  // onSubmit runs on Enter with the typed text.
  onSubmit?(details: SearchDetails): void;
  placeholder?: string;
  ref?: Ref<HTMLFormElement>;
}

// Search is the top bar's search: a field from `md` on; on phones an icon
// button that opens the field over the whole bar.
export function AppShellSearch({
  value,
  defaultValue = '',
  onValueChange,
  onSubmit,
  placeholder,
  css,
  ...rest
}: AppShellSearchProps) {
  const styles = useStyles();
  const { texts } = useShell();
  const [text, setText] = useControllableState({
    value,
    defaultValue,
    onChange: (v) => onValueChange?.({ value: v }),
  });
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <IconButton
        variant="ghost"
        size="md"
        css={[styles.iconButton, styles.searchToggle]}
        aria-label={texts.text('search')}
        aria-expanded={open}
        onClick={() => {
          setOpen(true);
          requestAnimationFrame(() => input.current?.focus());
        }}
        data-testid="search-open"
      >
        <icons.search />
      </IconButton>
      <chakra.form
        role="search"
        css={[styles.search, css]}
        data-open={open ? '' : undefined}
        onSubmit={(e: FormEvent<HTMLFormElement>) => {
          e.preventDefault();
          onSubmit?.({ value: text });
        }}
        {...rest}
      >
        <SearchInput
          ref={input}
          size="sm"
          value={text}
          onValueChange={(d) => setText(d.value)}
          placeholder={placeholder}
          translations={{ label: texts.text('search'), placeholder: texts.text('searchPlaceholder') }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setOpen(false);
          }}
          data-testid="search-input"
        />
        <IconButton
          variant="ghost"
          size="md"
          css={[styles.iconButton, styles.searchClose]}
          aria-label={texts.text('searchClose')}
          onClick={() => setOpen(false)}
        >
          <icons.close />
        </IconButton>
      </chakra.form>
    </>
  );
}
