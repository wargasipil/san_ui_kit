import { Button } from '@chakra-ui/react';
import { useDataTable } from '../context';

// DeleteAll asks, then deletes every row (one call to onDeleteAll).
export function DeleteAll() {
  const { canDeleteAll, rows, ask, texts, styles } = useDataTable();
  if (!canDeleteAll) return null;
  return (
    <Button
      size="sm"
      variant="outline"
      css={styles.deleteButton}
      disabled={rows.length === 0}
      onClick={() => ask('all')}
      data-testid="delete-all"
    >
      {texts.text('deleteAll')}
    </Button>
  );
}
