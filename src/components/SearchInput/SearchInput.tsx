import { chakra, Input, type InputProps, useControllableState } from '@chakra-ui/react';
import type { Ref } from 'react';
import { icons } from '../../icons';
import { type Translations, useTexts } from '../../i18n/context';
import type { KitKey } from '../../i18n/translate';
import { useSlotStyles } from '../../theme/recipe';
import type { searchInputRecipe } from './SearchInput.recipe';

// SearchInput is a search field with the search icon at its start, used by
// the top bar's search, the menu drawer and app pages. Its accessible name is
// `label` (default "Search"). Its looks are the `sanSearchInput` slot recipe.

export const searchInputTexts = {
  label: 'search.label',
  placeholder: 'search.placeholder',
} as const satisfies Record<string, KitKey>;
export type SearchInputTranslations = Translations<keyof typeof searchInputTexts>;

export interface SearchValueDetails {
  value: string;
}

export interface SearchInputProps
  extends Omit<InputProps, 'value' | 'defaultValue' | 'onChange' | 'type' | 'size'> {
  value?: string;
  defaultValue?: string;
  onValueChange?(details: SearchValueDetails): void;
  size?: 'sm' | 'md' | 'lg';
  translations?: SearchInputTranslations;
  ref?: Ref<HTMLInputElement>;
}

export function SearchInput({
  value,
  defaultValue = '',
  onValueChange,
  size = 'md',
  placeholder,
  translations,
  css,
  ...rest
}: SearchInputProps) {
  const texts = useTexts(searchInputTexts, translations);
  const styles = useSlotStyles<typeof searchInputRecipe>('sanSearchInput', { size });
  const [text, setText] = useControllableState({
    value,
    defaultValue,
    onChange: (v) => onValueChange?.({ value: v }),
  });
  return (
    <chakra.div css={styles.root} data-testid="search-input-root">
      <chakra.span css={styles.icon} aria-hidden>
        <icons.search />
      </chakra.span>
      <Input
        type="search"
        size={size}
        css={[styles.input, css]}
        value={text}
        placeholder={placeholder ?? texts.text('placeholder')}
        aria-label={texts.text('label')}
        onChange={(e) => setText(e.target.value)}
        {...rest}
      />
    </chakra.div>
  );
}
