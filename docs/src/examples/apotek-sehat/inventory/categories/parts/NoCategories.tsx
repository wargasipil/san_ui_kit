import { Button } from '@chakra-ui/react';
import { EmptyState, icons, useT } from '@wargasipil/san-ui-kit';
import { FolderIcon } from 'lucide-react';
import type { CatKey } from '../messages';

// NoCategories shows when the shop has no category yet (guidelines section
// 6, rule 4): what is missing and the action that fills it. A search with
// no match shows the table's own "Nothing matches" instead.
export function NoCategories({ onAdd }: { onAdd(): void }) {
  const { t } = useT<CatKey>();
  return (
    <EmptyState.Root size="md">
      <EmptyState.Indicator>
        <FolderIcon />
      </EmptyState.Indicator>
      <EmptyState.Title>{t('cat.empty')}</EmptyState.Title>
      <EmptyState.Description>{t('cat.emptyHint')}</EmptyState.Description>
      <EmptyState.Actions>
        <Button colorPalette="brand" onClick={onAdd}>
          <icons.add />
          {t('cat.add')}
        </Button>
      </EmptyState.Actions>
    </EmptyState.Root>
  );
}
