import { Button } from '@chakra-ui/react';
import { EmptyState, icons, useT } from '@wargasipil/san-ui-kit';
import { TruckIcon } from 'lucide-react';
import type { SupKey } from '../messages';

// NoSuppliers shows when the filter leaves no supplier (guidelines section
// 6, rule 4): what is missing and the action that fills it. A search with no
// match shows the table's own "Nothing matches" instead.
export function NoSuppliers({ onAdd }: { onAdd(): void }) {
  const { t } = useT<SupKey>();
  return (
    <EmptyState.Root size="md">
      <EmptyState.Indicator>
        <TruckIcon />
      </EmptyState.Indicator>
      <EmptyState.Title>{t('sup.empty')}</EmptyState.Title>
      <EmptyState.Description>{t('sup.emptyHint')}</EmptyState.Description>
      <EmptyState.Actions>
        <Button colorPalette="brand" onClick={onAdd}>
          <icons.add />
          {t('sup.add')}
        </Button>
      </EmptyState.Actions>
    </EmptyState.Root>
  );
}
