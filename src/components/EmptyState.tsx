import { EmptyState as ChakraEmptyState, VStack } from '@chakra-ui/react';
import { InboxIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { useT } from '../i18n/context';

// EmptyState fills a list or page that has nothing to show yet.

export interface EmptyStateProps {
  icon?: ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  // action is usually a button that creates the first item.
  action?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

export function EmptyState({ icon, title, description, action, size = 'md' }: EmptyStateProps) {
  const { t } = useT();
  return (
    <ChakraEmptyState.Root size={size} data-testid="empty-state">
      <ChakraEmptyState.Content>
        <ChakraEmptyState.Indicator color="ink.muted">{icon ?? <InboxIcon />}</ChakraEmptyState.Indicator>
        <VStack textAlign="center" gap="1">
          <ChakraEmptyState.Title>{title ?? t('empty.title')}</ChakraEmptyState.Title>
          {description && <ChakraEmptyState.Description color="ink.muted">{description}</ChakraEmptyState.Description>}
        </VStack>
        {action}
      </ChakraEmptyState.Content>
    </ChakraEmptyState.Root>
  );
}
