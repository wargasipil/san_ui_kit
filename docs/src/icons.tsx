import { Box, Heading, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { type IconGroup, iconGroups, type IconName, SanIcon, SearchInput, useT } from '@wargasipil/san-ui-kit';
import { useCallback, useMemo, useState } from 'react';
import type { SiteKey } from './messages';

// The icon reference of the Icons page: every meaning of the kit's map as a
// searchable grid, grouped as in iconGroups. Each cell shows the icon, its
// name in the map and the Lucide icon behind it. The search matches both
// names, so "trash" finds `delete`.

// lucideName reads the Lucide icon's name from the class Lucide puts on every
// svg ("lucide lucide-trash-2").
function lucideName(svg: SVGSVGElement | null): string {
  const m = /\blucide-([\w-]+)/.exec(svg?.getAttribute('class') ?? '');
  return m ? m[1] : '';
}

function IconCell({ name, onLucide }: { name: IconName; onLucide(name: IconName, lucide: string): void }) {
  const { t } = useT<SiteKey>();
  const [lucide, setLucide] = useState('');
  const ref = useCallback(
    (svg: SVGSVGElement | null) => {
      const found = lucideName(svg);
      if (found) {
        setLucide(found);
        onLucide(name, found);
      }
    },
    [name, onLucide],
  );
  return (
    <Stack
      gap="2"
      align="center"
      textAlign="center"
      py="4"
      px="2"
      rounded="lg"
      borderWidth="1px"
      borderColor="border"
      bg="surface"
      data-testid="icon-cell"
      data-icon-name={name}
    >
      <SanIcon name={name} size="lg" color="brand.fg" ref={ref} />
      <Text fontFamily="mono" fontSize="xs" color="ink">
        icons.{name}
      </Text>
      <Text fontSize="xs" color="ink.muted">
        {lucide && t('icons.lucide', { name: lucide })}
      </Text>
    </Stack>
  );
}

export function IconGrid() {
  const { t } = useT<SiteKey>();
  const [query, setQuery] = useState('');
  // The Lucide names, filled in as the cells render, so the search finds them.
  const [lucide, setLucide] = useState<Partial<Record<IconName, string>>>({});
  const onLucide = useCallback(
    (name: IconName, found: string) => setLucide((m) => (m[name] === found ? m : { ...m, [name]: found })),
    [],
  );
  const q = query.trim().toLowerCase();
  const matches = useCallback(
    (name: IconName) => q === '' || name.toLowerCase().includes(q) || (lucide[name] ?? '').includes(q),
    [q, lucide],
  );
  const groups = useMemo(
    () =>
      (Object.keys(iconGroups) as IconGroup[])
        .map((group) => ({ group, names: (iconGroups[group] as readonly IconName[]).filter(matches) }))
        .filter((g) => g.names.length > 0),
    [matches],
  );
  const count = groups.reduce((n, g) => n + g.names.length, 0);

  return (
    <Stack gap="6" my="6">
      <HStack gap="4" wrap="wrap">
        <Box flex="1" minW="56" maxW="sm">
          <SearchInput
            value={query}
            onValueChange={({ value }) => setQuery(value)}
            translations={{ label: t('icons.search'), placeholder: t('icons.search') }}
            data-testid="icon-search"
          />
        </Box>
        <Text fontSize="sm" color="ink.muted" data-testid="icon-count">
          {t('icons.count', { n: count })}
        </Text>
      </HStack>
      {count === 0 && (
        <Text color="ink.muted" data-testid="icon-no-match">
          {t('icons.noMatch', { q: query.trim() })}
        </Text>
      )}
      {groups.map(({ group, names }) => (
        <Stack key={group} gap="3">
          <Heading as="h3" size="sm" color="ink">
            {t(`icons.group.${group}`)}
          </Heading>
          <SimpleGrid minChildWidth={{ base: '150px', md: '176px' }} gap="3">
            {names.map((name) => (
              <IconCell key={name} name={name} onLucide={onLucide} />
            ))}
          </SimpleGrid>
        </Stack>
      ))}
    </Stack>
  );
}
