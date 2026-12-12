import { Checkbox } from '@chakra-ui/react';
import { pageSelection, togglePage } from '../logic';
import { useDataTable } from '../context';

export interface SelectPageProps {
  size?: 'sm' | 'md';
  // showLabel shows "Select page" next to the box (the phone cards' bar);
  // otherwise only screen readers get it.
  showLabel?: boolean;
}

// SelectPage is the checkbox that selects every row of the page: checked,
// indeterminate when some are, empty when none.
export function SelectPage({ size = 'sm', showLabel = false }: SelectPageProps) {
  const { selected, setSelected, pageKeys, texts, styles } = useDataTable();
  const state = pageSelection(selected, pageKeys);
  return (
    <Checkbox.Root
      size={size}
      css={styles.checkbox}
      checked={state === 'all' ? true : state === 'some' ? 'indeterminate' : false}
      disabled={pageKeys.length === 0}
      onCheckedChange={() => setSelected(togglePage(selected, pageKeys))}
      data-testid="select-page"
    >
      <Checkbox.HiddenInput />
      <Checkbox.Control />
      {showLabel ? (
        <Checkbox.Label css={styles.selectPageLabel}>{texts.text('selectPage')}</Checkbox.Label>
      ) : (
        <Checkbox.Label srOnly>{texts.text('selectPage')}</Checkbox.Label>
      )}
    </Checkbox.Root>
  );
}
