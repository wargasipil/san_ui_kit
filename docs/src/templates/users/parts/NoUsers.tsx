import { Button } from '@chakra-ui/react';
import { EmptyState, icons, useT } from '@wargasipil/san-ui-kit';
import { UsersIcon } from 'lucide-react';
import type { UserKey } from '../messages';

// NoUsers shows when the filter leaves no user (guidelines section 6, rule
// 4): what is missing and the action that fills it. A search with no match
// shows the table's own "Nothing matches" instead.
export function NoUsers({ onAdd }: { onAdd(): void }) {
  const { t } = useT<UserKey>();
  return (
    <EmptyState.Root size="md">
      <EmptyState.Indicator>
        <UsersIcon />
      </EmptyState.Indicator>
      <EmptyState.Title>{t('user.empty')}</EmptyState.Title>
      <EmptyState.Description>{t('user.emptyHint')}</EmptyState.Description>
      <EmptyState.Actions>
        <Button colorPalette="brand" onClick={onAdd}>
          <icons.add />
          {t('user.add')}
        </Button>
      </EmptyState.Actions>
    </EmptyState.Root>
  );
}
