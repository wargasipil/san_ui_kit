import { Button } from '@chakra-ui/react';
import { EmptyState, icons, notify, useT } from '@wargasipil/san-ui-kit';
import type { DemoKey } from '../demoMessages';

export default function EmptyStateAction() {
  const { t } = useT<DemoKey>();
  return (
    <EmptyState.Root>
      <EmptyState.Indicator>
        <icons.workflow />
      </EmptyState.Indicator>
      <EmptyState.Title>{t('demo.empty.title')}</EmptyState.Title>
      <EmptyState.Description>{t('demo.empty.description')}</EmptyState.Description>
      <EmptyState.Actions>
        <Button size="sm" colorPalette="brand" onClick={() => notify(t('demo.empty.created'), 'success')}>
          <icons.add />
          {t('demo.empty.newWorkflow')}
        </Button>
      </EmptyState.Actions>
    </EmptyState.Root>
  );
}
