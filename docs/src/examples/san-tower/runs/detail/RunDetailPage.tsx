import { HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import {
  AppShell,
  CodeBlock,
  confirm,
  icons,
  notify,
  PageHeader,
  Stat,
  StatusBadge,
  useT,
} from '@wargasipil/san-ui-kit';
import type { MouseEvent } from 'react';
import { AppFrame } from '../../shared/AppFrame';
import { startedText } from './format';
import { deleteRun, run } from './data';
import type { RunKey } from './messages';
import { RunFacts } from './parts/RunFacts';
import { Section } from './parts/Section';
import { StepList } from './parts/StepList';

// A detail page, centred at about 960 px: a back link (on phones a back arrow
// in the top bar), the title with the status badge, the key facts as Stat
// tiles, then sections. Deleting the run asks first with confirm(), naming
// what is lost; the confirm button stays busy until the request ends.
export default function RunDetailPage() {
  const { t, lang } = useT<RunKey>();
  const done = run.steps.filter((s) => s.status !== 'running' && s.status !== 'pending').length;

  // In an app the router goes back to the runs list.
  const back = (e?: MouseEvent) => {
    e?.preventDefault();
    notify(t('run.backToRuns'), 'info');
  };

  const remove = () =>
    confirm({
      destructive: true,
      title: t('run.deleteTitle', { no: run.no }),
      description: t('run.deleteMessage'),
      onConfirm: async () => {
        await deleteRun(run.no);
        notify(t('run.deleted', { no: run.no }), 'success');
      },
    });

  return (
    <AppFrame page="runs">
      {/* No card below names the run, so the phone's top bar shows its number instead of the menu label. */}
      <AppShell.Page width="detail" back={{ onClick: () => back() }} title={t('run.title', { no: run.no })}>
        <PageHeader.Root>
          <PageHeader.Back onClick={back}>{t('run.backToRuns')}</PageHeader.Back>
          <PageHeader.Title>{t('run.title', { no: run.no })}</PageHeader.Title>
          <PageHeader.Description>
            <HStack gap="2" wrap="wrap">
              <StatusBadge status={run.status} />
              <Text as="span">{t('run.startedAt', { at: startedText(run.started, lang) })}</Text>
            </HStack>
          </PageHeader.Description>
          <PageHeader.Actions>
            <AppShell.PageActions
              main={{
                value: 'rerun',
                label: t('run.runAgain'),
                icon: <icons.run />,
                onSelect: () => notify(t('run.started'), 'success'),
              }}
              more={[
                {
                  value: 'copy',
                  label: t('run.copyLink'),
                  icon: <icons.link />,
                  onSelect: () => notify(t('run.linkCopied'), 'success'),
                },
                { value: 'delete', label: t('run.delete'), icon: <icons.delete />, destructive: true, onSelect: remove },
              ]}
            />
          </PageHeader.Actions>
        </PageHeader.Root>

        <Stack gap="5">
          <SimpleGrid columns={{ base: 2, md: 4 }} gap="3">
            <Stat label={t('run.duration')} value={run.duration} />
            <Stat label={t('run.steps')} value={t('run.stepsDone', { done, all: run.steps.length })} />
            <Stat label={t('run.retries')} value={run.retries} goodWhen="down" />
            <Stat label={t('run.posts')} value={run.posts} />
          </SimpleGrid>
          <Section title={t('run.steps')}>
            <StepList steps={run.steps} />
          </Section>
          <Section title={t('run.details')}>
            <RunFacts run={run} />
          </Section>
          <Section title={t('run.log')}>
            <CodeBlock code={run.log} language="log" maxH="16rem" />
          </Section>
        </Stack>
      </AppShell.Page>
    </AppFrame>
  );
}
