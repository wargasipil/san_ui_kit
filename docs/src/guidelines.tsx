import { Box, Link, List, Text } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import { type ComponentProps, type ComponentType, useEffect, useMemo, useState } from 'react';
import Guidelines from '../guidelines.md';
import type { SiteKey } from './messages';
import { anchorFromHash } from './routes';

// The Guidelines page renders docs/guidelines.md itself (one source: the
// page and the repository show the same file), with the list of its sections
// right under its title. The sections are the page's own h2 and h3 headings,
// with the ids mdx.tsx gives them, read once the page is on screen.

interface Heading {
  level: 2 | 3;
  text: string;
  id: string;
}

function GuidelinesContents() {
  const { t } = useT<SiteKey>();
  const [headings, setHeadings] = useState<Heading[]>([]);

  useEffect(() => {
    const found = document.querySelectorAll<HTMLHeadingElement>('[data-guidelines] :is(h2, h3)[id]');
    setHeadings([...found].map((h) => ({ level: h.tagName === 'H3' ? 3 : 2, text: h.textContent ?? '', id: h.id })));
    // Opened from a section link (#/guidelines#5-layout): scroll to it now that it is there.
    const anchor = anchorFromHash(location.hash);
    if (anchor) document.getElementById(anchor)?.scrollIntoView();
  }, []);

  return (
    <Box
      as="nav"
      aria-label={t('guidelines.contents')}
      borderWidth="1px"
      borderColor="border"
      rounded="lg"
      bg="surface"
      p="4"
      my="6"
    >
      <Text fontWeight="semibold" color="ink" mb="2">
        {t('guidelines.contents')}
      </Text>
      <List.Root variant="plain" gap="1" css={{ columnCount: { base: 1, md: 2 }, columnGap: '8' }}>
        {headings.map((h) => (
          <List.Item key={h.id} ps={h.level === 3 ? '4' : '0'} breakInside="avoid">
            <Link href={`#/guidelines#${h.id}`} color="brand.fg" fontSize="sm">
              {h.text}
            </Link>
          </List.Item>
        ))}
      </List.Root>
    </Box>
  );
}

type Components = Record<string, unknown> & { h1?: ComponentType<ComponentProps<'h1'>> };

export function GuidelinesPage({ components = {} }: { components?: Components }) {
  // The file's title, then the list of its sections.
  const withContents = useMemo(() => {
    const H1 = components.h1 ?? ((p: ComponentProps<'h1'>) => <h1 {...p} />);
    return {
      ...components,
      h1: (p: ComponentProps<'h1'>) => (
        <>
          <H1 {...p} />
          <GuidelinesContents />
        </>
      ),
    };
  }, [components]);
  return (
    <Box data-guidelines="">
      <Guidelines components={withContents} />
    </Box>
  );
}
