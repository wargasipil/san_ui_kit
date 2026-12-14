import type { HTMLChakraProps } from '@chakra-ui/react';
import { type Ref, useState } from 'react';
import { useTexts } from '../../i18n/context';
import { useSlotStyles } from '../../theme/recipe';
import type { QuickFilterItem } from './logic';
import { Chips } from './parts/Chips';
import { StatusButton } from './parts/StatusButton';
import type { quickFilterRecipe } from './QuickFilter.recipe';
import { quickFilterTexts, type QuickFilterTranslations } from './texts';
import { useNarrow } from './useNarrow';

// QuickFilter is the row of quick status chips under a list's toolbar
// (guidelines section 6, rule 1): one chip per state the records go
// through, each with its count, exactly one selected ("Active 12", "Done
// 140", "All"). It is a radio group: Tab reaches the selected chip, the arrow
// keys move the selection. Its looks are the `sanQuickFilter` slot recipe.
//
//   <QuickFilter label="Status" value={status} onValueChange={({ value }) => setStatus(value)}
//     items={[{ value: 'active', label: 'Active', count: 12 }, { value: 'all', label: 'All' }]} />
//
// Put it between DataTable.Toolbar and DataTable.Table: it then sits in the
// list's white card. The filter panel's own chips (removable, "Clear all")
// stay for the filters the panel sets.
//
// Phones (`phone`, default 'auto'): below md the chips fold into ONE
// full-width status button (the current item, its count, a chevron) that
// opens a bottom sheet with every item, its count and a check on the current
// one; picking a row selects it and closes the sheet. From md on the chips
// show as before. phone="chips" keeps the chip row everywhere, "button" the
// button everywhere.

export type { QuickFilterItem } from './logic';

// QuickFilterPhone: 'auto' = the button below md, the chips from md on.
export type QuickFilterPhone = 'auto' | 'chips' | 'button';

export interface QuickFilterProps extends Omit<HTMLChakraProps<'div'>, 'defaultValue' | 'onChange'> {
  items: readonly QuickFilterItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?(details: { value: string }): void;
  // label names the group for screen readers ("Status"); on phones it is
  // also the sheet's title and starts the button's name ("Status: Active, 12").
  label: string;
  phone?: QuickFilterPhone;
  translations?: QuickFilterTranslations;
  ref?: Ref<HTMLDivElement>;
}

export function QuickFilter({
  items,
  value,
  defaultValue,
  onValueChange,
  label,
  phone = 'auto',
  translations,
  ...rest
}: QuickFilterProps) {
  const styles = useSlotStyles<typeof quickFilterRecipe>('sanQuickFilter');
  const texts = useTexts(quickFilterTexts, translations);
  const isPhone = useNarrow();
  const [own, setOwn] = useState(defaultValue ?? items[0]?.value);
  const shown = value ?? own;

  const pick = (next: string) => {
    if (value === undefined) setOwn(next);
    if (next !== shown) onValueChange?.({ value: next });
  };

  const button = phone === 'button' || (phone === 'auto' && isPhone);
  if (button) {
    return <StatusButton items={items} shown={shown} label={label} onPick={pick} texts={texts} styles={styles} {...rest} />;
  }
  return <Chips items={items} shown={shown} label={label} onPick={pick} styles={styles} {...rest} />;
}
