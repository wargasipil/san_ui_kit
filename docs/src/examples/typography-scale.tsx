import { Code, Heading, Stack, Table, Text } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import type { DemoKey } from '../demoMessages';

// Headings and body use the system font; code uses the system monospace.
// Tables and counters get tabular numbers so digits line up.
export default function TypographyScale() {
  const { t } = useT<DemoKey>();
  return (
    <Stack gap="4">
      <Heading as="h1" size="3xl">
        {t('demo.type.heading', { size: '3xl' })}
      </Heading>
      <Heading as="h2" size="xl">
        {t('demo.type.heading', { size: 'xl' })}
      </Heading>
      <Heading as="h3" size="md">
        {t('demo.type.heading', { size: 'md' })}
      </Heading>
      <Text>{t('demo.type.body')}</Text>
      <Text fontSize="sm" color="ink.muted">
        {t('demo.type.small')}
      </Text>
      <Text>
        {t('demo.type.inlineCode')} <Code>npm run docs:dev</Code>
      </Text>
      <Table.Root size="sm" maxW="sm" css={{ fontVariantNumeric: 'tabular-nums' }}>
        <Table.Body>
          {[1111.11, 88.8, 7.07].map((n) => (
            <Table.Row key={n}>
              <Table.Cell>{t('demo.type.tabular')}</Table.Cell>
              <Table.Cell textAlign="end">{n.toFixed(2)}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>
    </Stack>
  );
}
