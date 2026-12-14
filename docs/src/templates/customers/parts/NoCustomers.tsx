import { Button } from '@chakra-ui/react';
import { EmptyState, icons, useT } from '@wargasipil/san-ui-kit';
import { UserIcon } from 'lucide-react';
import type { CustKey } from '../messages';

// NoCustomers shows when the filter leaves no customer (guidelines section
// 6, rule 4): what is missing and the action that fills it. A search with no
// match shows the table's own "Nothing matches" instead.
export function NoCustomers({ onAdd }: { onAdd(): void }) {
  const { t } = useT<CustKey>();
  return (
    <EmptyState.Root size="md">
      <EmptyState.Indicator>
        <UserIcon />
      </EmptyState.Indicator>
      <EmptyState.Title>{t('cust.empty')}</EmptyState.Title>
      <EmptyState.Description>{t('cust.emptyHint')}</EmptyState.Description>
      <EmptyState.Actions>
        <Button colorPalette="brand" onClick={onAdd}>
          <icons.add />
          {t('cust.add')}
        </Button>
      </EmptyState.Actions>
    </EmptyState.Root>
  );
}
