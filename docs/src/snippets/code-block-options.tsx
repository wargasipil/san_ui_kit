import { Stack } from '@chakra-ui/react';
import { CodeBlock, useT } from '@wargasipil/san-ui-kit';
import type { DemoKey } from '../demoMessages';

export default function CodeBlockOptions() {
  const { t } = useT<DemoKey>();
  const line = (i: number) => `12:00:${String(i).padStart(2, '0')} ${t('demo.code.step', { n: i + 1 })}`;
  const log = Array.from({ length: 40 }, (_, i) => line(i)).join('\n');
  const json = JSON.stringify(
    { id: 'run-0042', status: 'failed', error: t('demo.code.timeout'), steps: ['fetch', 'parse', 'upload'] },
    null,
    2,
  );
  return (
    <Stack gap="4">
      {/* maxH makes long output scroll inside the block. */}
      <CodeBlock code={log} title="run.log" maxH="10rem" />
      {/* wrap breaks long lines instead of scrolling sideways. */}
      <CodeBlock code={json} language="json" wrap />
    </Stack>
  );
}
