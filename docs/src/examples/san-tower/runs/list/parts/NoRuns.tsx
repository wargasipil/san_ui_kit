import { Button } from '@chakra-ui/react';
import { EmptyState, icons, useT } from '@wargasipil/san-ui-kit';
import type { RunsKey } from '../messages';

// NoRuns is the page's empty state: it says what is missing and offers the
// action that fills it (guidelines section 6). A search with no match shows
// the table's own "Nothing matches" state instead.
export function NoRuns({ onRun }: { onRun(): void }) {
  const { t } = useT<RunsKey>();
  return (
    <EmptyState.Root size="md">
      <EmptyState.Indicator>
        <icons.run />
      </EmptyState.Indicator>
      <EmptyState.Title>{t('runs.noRuns')}</EmptyState.Title>
      <EmptyState.Description>{t('runs.noRunsHint')}</EmptyState.Description>
      <EmptyState.Actions>
        <Button colorPalette="brand" onClick={onRun}>
          <icons.run />
          {t('runs.runNow')}
        </Button>
      </EmptyState.Actions>
    </EmptyState.Root>
  );
}
