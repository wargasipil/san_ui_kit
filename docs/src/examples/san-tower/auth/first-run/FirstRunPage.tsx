import { Box, Button } from '@chakra-ui/react';
import { AppShell, EmptyState, icons, notify, PageHeader, useT } from '@wargasipil/san-ui-kit';
import { AppFrame } from '../../shared/AppFrame';
import type { FirstKey } from './messages';
import { SetupSteps } from './parts/SetupSteps';

// The first run of a page that is empty until the user does one thing: an
// EmptyState that says what is missing, why it matters, the steps, and the
// one action that fills it (guidelines section 6). The page header carries
// no action of its own, so the empty state's button is the only solid one.
export default function FirstRunPage() {
  const { t } = useT<FirstKey>();

  return (
    <AppFrame page="remotes">
      <AppShell.Page>
        <PageHeader.Root>
          <PageHeader.Title>{t('first.title')}</PageHeader.Title>
          <PageHeader.Description>{t('first.description')}</PageHeader.Description>
        </PageHeader.Root>

        <Box
          borderWidth="1px"
          borderStyle="dashed"
          borderColor="border"
          rounded="xl"
          bg="surface"
          py={{ base: '8', md: '14' }}
        >
          <EmptyState.Root size="lg">
            <EmptyState.Indicator>
              <icons.browser />
            </EmptyState.Indicator>
            <EmptyState.Title>{t('first.emptyTitle')}</EmptyState.Title>
            <EmptyState.Description>{t('first.emptyText')}</EmptyState.Description>
            <SetupSteps />
            <EmptyState.Actions>
              <Button
                colorPalette="brand"
                onClick={() => notify(t('first.waiting'), 'loading', t('first.waitingHint'))}
              >
                <icons.connection />
                {t('first.connect')}
              </Button>
              <Button variant="ghost" colorPalette="brand" onClick={() => notify(t('first.docsOpened'), 'info')}>
                <icons.openExternal />
                {t('first.howItWorks')}
              </Button>
            </EmptyState.Actions>
          </EmptyState.Root>
        </Box>
      </AppShell.Page>
    </AppFrame>
  );
}
