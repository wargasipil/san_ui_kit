import { Checkbox } from '@chakra-ui/react';
import { useDataTable } from '../context';
import { type RowKey, toggleRow } from '../logic';

export interface SelectRowProps {
  rowKey: RowKey;
  size?: 'sm' | 'md';
  testId?: string;
}

// SelectRow is the checkbox of one row (a table row or a phone card).
export function SelectRow({ rowKey, size = 'sm', testId = 'row-checkbox' }: SelectRowProps) {
  const { selected, setSelected, texts, styles } = useDataTable();
  return (
    <Checkbox.Root
      size={size}
      css={styles.checkbox}
      checked={selected.has(rowKey)}
      onCheckedChange={() => setSelected(toggleRow(selected, rowKey))}
      data-testid={testId}
    >
      <Checkbox.HiddenInput />
      <Checkbox.Control />
      <Checkbox.Label srOnly>{texts.text('selectRow')}</Checkbox.Label>
    </Checkbox.Root>
  );
}
