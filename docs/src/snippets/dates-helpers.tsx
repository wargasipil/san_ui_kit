import { Code, Input, Stack, Table, Text } from '@chakra-ui/react';
import { formatDate, formatRange, parseDateText, todayOf, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import type { DemoKey } from '../demoMessages';

// The helpers behind the pickers, for an app's own lists and tables: read a
// typed day the way the fields do, and show days the same way.
export default function DatesHelpers() {
  const { lang, t } = useT<DemoKey>();
  const [text, setText] = useState('30/6/26');
  const result = parseDateText(text, todayOf());
  const rows: [string, string][] = [
    ['formatDate', formatDate({ year: 2026, month: 12, day: 18 }, lang)],
    ['formatRange', formatRange({ year: 2026, month: 11, day: 14 }, { year: 2026, month: 12, day: 13 }, lang)],
    [
      'parseDateText',
      !result
        ? t('demo.empty')
        : result.ok
          ? formatDate(result.value, lang)
          : t('demo.dates.problem', { code: result.problem.code }),
    ],
  ];
  return (
    <Stack gap="3" maxW="lg">
      <Input value={text} onChange={(e) => setText(e.target.value)} aria-label={t('demo.dates.type')} maxW="xs" />
      <Table.Root size="sm">
        <Table.Body>
          {rows.map(([name, out]) => (
            <Table.Row key={name}>
              <Table.Cell>
                <Code>{name}</Code>
              </Table.Cell>
              <Table.Cell>
                <Text>{out}</Text>
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>
    </Stack>
  );
}
