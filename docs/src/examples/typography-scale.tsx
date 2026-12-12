import { Code, Heading, Stack, Table, Text } from '@chakra-ui/react';

// Headings and body use the system font; code uses the system monospace.
// Tables and counters get tabular numbers so digits line up.
export default function TypographyScale() {
  return (
    <Stack gap="4">
      <Heading as="h1" size="3xl">
        Heading 3xl
      </Heading>
      <Heading as="h2" size="xl">
        Heading xl
      </Heading>
      <Heading as="h3" size="md">
        Heading md
      </Heading>
      <Text>
        Body text in the system font. It is the font the operating system draws its own windows with, so it loads
        instantly and reads well on every screen.
      </Text>
      <Text fontSize="sm" color="ink.muted">
        Small muted text for hints and descriptions.
      </Text>
      <Text>
        Inline code: <Code>npm run docs:dev</Code>
      </Text>
      <Table.Root size="sm" maxW="sm" css={{ fontVariantNumeric: 'tabular-nums' }}>
        <Table.Body>
          {[1111.11, 88.8, 7.07].map((n) => (
            <Table.Row key={n}>
              <Table.Cell>Tabular</Table.Cell>
              <Table.Cell textAlign="end">{n.toFixed(2)}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>
    </Stack>
  );
}
