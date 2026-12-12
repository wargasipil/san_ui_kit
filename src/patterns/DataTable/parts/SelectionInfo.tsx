import { Button, chakra } from '@chakra-ui/react';
import { useDataTable } from '../context';

// SelectionInfo shows "N selected" and a Clear button while rows are selected.
export function SelectionInfo() {
  const { selectable, selected, setSelected, texts, styles, view } = useDataTable();
  // On phones the bulk bar shows the selection.
  if (!selectable || selected.size === 0 || view === 'cards') return null;
  return (
    <>
      <chakra.span css={styles.selectionCount} data-testid="selected-count">
        {texts.text('selected', { n: selected.size })}
      </chakra.span>
      <Button size="sm" variant="ghost" onClick={() => setSelected(new Set())}>
        {texts.text('clearSelection')}
      </Button>
    </>
  );
}
