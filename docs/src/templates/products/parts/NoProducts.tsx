import { Button } from '@chakra-ui/react';
import { EmptyState, icons, useT } from '@wargasipil/san-ui-kit';
import { PillIcon } from 'lucide-react';
import type { ProdKey } from '../messages';

// NoProducts shows when no medicine is left to show (guidelines section 6,
// rule 4): what is missing and the action that fills it.
export function NoProducts({ onAdd }: { onAdd(): void }) {
  const { t } = useT<ProdKey>();
  return (
    <EmptyState.Root size="md">
      <EmptyState.Indicator>
        <PillIcon />
      </EmptyState.Indicator>
      <EmptyState.Title>{t('prod.empty')}</EmptyState.Title>
      <EmptyState.Description>{t('prod.emptyHint')}</EmptyState.Description>
      <EmptyState.Actions>
        <Button colorPalette="brand" onClick={onAdd}>
          <icons.add />
          {t('prod.add')}
        </Button>
      </EmptyState.Actions>
    </EmptyState.Root>
  );
}
