import { Box, Code as InlineCode, Heading, Link, List, Separator, Table, Text } from '@chakra-ui/react';
import { Children, isValidElement, type ComponentProps, type ReactElement, type ReactNode } from 'react';
import { Code } from './Code';

// The MDX components: every Markdown element of a page rendered with Chakra
// and the kit's tokens. Fenced code goes through Code (Shiki).

function slug(children: ReactNode): string {
  const text = Children.toArray(children)
    .map((c) => (typeof c === 'string' || typeof c === 'number' ? String(c) : ''))
    .join('');
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

type CodeChild = ReactElement<{ className?: string; children?: ReactNode }>;

function Pre({ children }: ComponentProps<'pre'>) {
  const child = Children.only(children);
  if (!isValidElement(child)) return <pre>{children}</pre>;
  const { className, children: text } = (child as CodeChild).props;
  const lang = /language-([\w-]+)/.exec(className ?? '')?.[1];
  return (
    <Box my="4">
      <Code code={String(text ?? '')} lang={lang} />
    </Box>
  );
}

export const mdxComponents = {
  h1: (p: ComponentProps<'h1'>) => (
    <Heading as="h1" size="3xl" color="ink" mb="2" letterSpacing="tight">
      {p.children}
    </Heading>
  ),
  h2: (p: ComponentProps<'h2'>) => (
    <Heading as="h2" id={slug(p.children)} size="xl" color="ink" mt="10" mb="3" scrollMarginTop="20">
      {p.children}
    </Heading>
  ),
  h3: (p: ComponentProps<'h3'>) => (
    <Heading as="h3" id={slug(p.children)} size="md" color="ink" mt="6" mb="2" scrollMarginTop="20">
      {p.children}
    </Heading>
  ),
  p: (p: ComponentProps<'p'>) => (
    <Text my="3" lineHeight="1.75" color="ink">
      {p.children}
    </Text>
  ),
  a: ({ href = '', children }: ComponentProps<'a'>) => {
    const external = /^https?:/.test(href);
    return (
      <Link
        href={href}
        color="brand.fg"
        textDecoration="underline"
        textUnderlineOffset="3px"
        target={external ? '_blank' : undefined}
        rel={external ? 'noreferrer' : undefined}
      >
        {children}
      </Link>
    );
  },
  ul: (p: ComponentProps<'ul'>) => (
    <List.Root as="ul" ps="5" my="3" gap="1.5" lineHeight="1.7">
      {p.children}
    </List.Root>
  ),
  ol: (p: ComponentProps<'ol'>) => (
    <List.Root as="ol" ps="5" my="3" gap="1.5" lineHeight="1.7">
      {p.children}
    </List.Root>
  ),
  li: (p: ComponentProps<'li'>) => <List.Item>{p.children}</List.Item>,
  code: (p: ComponentProps<'code'>) => (
    <InlineCode size="sm" variant="subtle" colorPalette="gray">
      {p.children}
    </InlineCode>
  ),
  pre: Pre,
  hr: () => <Separator my="8" />,
  blockquote: (p: ComponentProps<'blockquote'>) => (
    <Box borderStartWidth="3px" borderColor="brand.solid" bg="brand.subtle" px="4" py="1" my="4" rounded="sm">
      {p.children}
    </Box>
  ),
  table: (p: ComponentProps<'table'>) => (
    <Table.ScrollArea borderWidth="1px" borderColor="border" rounded="md" my="4">
      <Table.Root size="sm">{p.children}</Table.Root>
    </Table.ScrollArea>
  ),
  thead: (p: ComponentProps<'thead'>) => <Table.Header>{p.children}</Table.Header>,
  tbody: (p: ComponentProps<'tbody'>) => <Table.Body>{p.children}</Table.Body>,
  tr: (p: ComponentProps<'tr'>) => <Table.Row>{p.children}</Table.Row>,
  th: (p: ComponentProps<'th'>) => <Table.ColumnHeader>{p.children}</Table.ColumnHeader>,
  td: (p: ComponentProps<'td'>) => <Table.Cell verticalAlign="top">{p.children}</Table.Cell>,
};
