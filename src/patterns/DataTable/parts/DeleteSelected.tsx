import { Button } from '@chakra-ui/react';
import { icons } from '../../../icons';
import { useDataTable } from '../context';

// DeleteSelected asks, then deletes the selected rows. On phones it moves into
// the bulk bar (`inBar`).
export function DeleteSelected({ inBar = false }: { inBar?: boolean }) {
  const { canDeleteSelected, selected, ask, texts, styles, view } = useDataTable();
  if (!canDeleteSelected || (view === 'cards' && !inBar)) return null;
  return (
    <Button
      size="sm"
      variant="outline"
      css={styles.deleteButton}
      disabled={selected.size === 0}
      onClick={() => ask('selected')}
      data-testid="delete-selected"
    >
      <icons.delete />
      {texts.text('deleteSelected', { n: selected.size })}
    </Button>
  );
}
