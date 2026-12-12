import { Button, chakra } from '@chakra-ui/react';
import { useDataTable } from '../context';
import { DeleteSelected } from './DeleteSelected';

// BulkBar holds the selection's count and actions on phones, kept above the
// app's bottom bar (AppShell's --san-bottom-bar-height).
export function BulkBar() {
  const { selectable, selected, setSelected, texts, styles, view } = useDataTable();
  if (view !== 'cards' || !selectable || selected.size === 0) return null;
  return (
    <chakra.div css={styles.bulkBar} data-testid="bulk-bar">
      <chakra.span css={styles.selectionCount} data-testid="selected-count">
        {texts.text('selected', { n: selected.size })}
      </chakra.span>
      <Button size="sm" variant="ghost" onClick={() => setSelected(new Set())}>
        {texts.text('clearSelection')}
      </Button>
      <DeleteSelected inBar />
    </chakra.div>
  );
}
