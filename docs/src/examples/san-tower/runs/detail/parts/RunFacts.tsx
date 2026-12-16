import { DataList } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import type { RunDetail } from '../data';
import type { RunKey } from '../messages';

// RunFacts lists where the run came from: its workflow, trigger, browser and account.
export function RunFacts({ run }: { run: RunDetail }) {
  const { t } = useT<RunKey>();
  const facts: [RunKey, string][] = [
    ['run.workflow', run.workflow],
    ['run.trigger', t('run.triggerValue')],
    ['run.remote', run.remote],
    ['run.account', run.account],
  ];
  return (
    <DataList.Root orientation="horizontal" gap="3">
      {facts.map(([label, value]) => (
        <DataList.Item key={label}>
          <DataList.ItemLabel color="ink.muted" minW="36">
            {t(label)}
          </DataList.ItemLabel>
          <DataList.ItemValue color="ink">{value}</DataList.ItemValue>
        </DataList.Item>
      ))}
    </DataList.Root>
  );
}
