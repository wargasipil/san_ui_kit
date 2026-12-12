import { Stack } from '@chakra-ui/react';
import { CodeBlock } from '@wargasipil/san-ui-kit';

const json = JSON.stringify(
  { id: 'run-0042', status: 'failed', error: 'timeout after 60 s', steps: ['fetch', 'parse', 'upload'] },
  null,
  2,
);

const log = Array.from({ length: 40 }, (_, i) => `12:00:${String(i).padStart(2, '0')} step ${i + 1} done`).join('\n');

export default function CodeBlockOptions() {
  return (
    <Stack gap="4">
      {/* maxH makes long output scroll inside the block. */}
      <CodeBlock code={log} title="run.log" maxH="10rem" />
      {/* wrap breaks long lines instead of scrolling sideways. */}
      <CodeBlock code={json} language="json" wrap />
    </Stack>
  );
}
