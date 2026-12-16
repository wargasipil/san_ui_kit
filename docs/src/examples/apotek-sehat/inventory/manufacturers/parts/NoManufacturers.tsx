import { Button } from '@chakra-ui/react';
import { EmptyState, icons, useT } from '@wargasipil/san-ui-kit';
import { FactoryIcon } from 'lucide-react';
import type { MfKey } from '../messages';

// NoManufacturers shows when the filter leaves no manufacturer (guidelines
// section 6, rule 4): what is missing and the action that fills it. A
// search with no match shows the table's own "Nothing matches" instead.
export function NoManufacturers({ onAdd }: { onAdd(): void }) {
  const { t } = useT<MfKey>();
  return (
    <EmptyState.Root size="md">
      <EmptyState.Indicator>
        <FactoryIcon />
      </EmptyState.Indicator>
      <EmptyState.Title>{t('mf.empty')}</EmptyState.Title>
      <EmptyState.Description>{t('mf.emptyHint')}</EmptyState.Description>
      <EmptyState.Actions>
        <Button colorPalette="brand" onClick={onAdd}>
          <icons.add />
          {t('mf.add')}
        </Button>
      </EmptyState.Actions>
    </EmptyState.Root>
  );
}
