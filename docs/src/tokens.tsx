import { Box, Button, HStack, SimpleGrid, Stack, Text, Theme } from '@chakra-ui/react';
import {
  brand,
  brandSemantic,
  chart,
  contrastRatio,
  gray,
  type Pair,
  StatusBadge,
  statuses,
  statusPalette,
  surfaces,
} from '@wargasipil/san-ui-kit';
import type { ReactNode } from 'react';

// The colour reference of the Colours page: every palette and semantic token
// in light and dark next to each other. Each side is a Chakra <Theme>, so it
// shows that mode whatever the site's own mode is.

const shades = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
type Mode = 'light' | 'dark';

function Swatch({ token, label, sub }: { token: string; label: string; sub?: string }) {
  return (
    <Stack gap="1" minW="0">
      <Box h="9" rounded="md" bg={token} borderWidth="1px" borderColor="border" />
      <Text fontSize="xs" fontWeight="medium" color="ink" truncate title={label}>
        {label}
      </Text>
      {sub && (
        <Text fontSize="2xs" color="ink.muted" fontFamily="mono" truncate>
          {sub}
        </Text>
      )}
    </Stack>
  );
}

// BothModes renders children once per mode, side by side on wide screens.
export function BothModes({ children }: { children: (mode: Mode) => ReactNode }) {
  return (
    <SimpleGrid columns={{ base: 1, lg: 2 }} gap="0" my="5" rounded="lg" overflow="hidden" borderWidth="1px" borderColor="border">
      {(['light', 'dark'] as const).map((m) => (
        <Theme key={m} appearance={m} hasBackground bg="page" color="ink" p="4" data-testid={`tokens-${m}`}>
          <Text fontSize="xs" fontWeight="semibold" textTransform="uppercase" letterSpacing="wider" color="ink.muted" mb="3">
            {m === 'light' ? 'Light' : 'Dark'}
          </Text>
          {children(m)}
        </Theme>
      ))}
    </SimpleGrid>
  );
}

const pick = (p: Pair, m: Mode) => p[m === 'dark' ? 1 : 0];

// Palette shows one 50 … 950 scale (the same values in both modes).
export function Palette({ name }: { name: 'brand' | 'gray' | 'green' | 'red' | 'orange' | 'blue' }) {
  const raw: Partial<Record<string, Record<number, string>>> = { brand, gray };
  return (
    <Box my="4">
      <Text fontSize="sm" fontWeight="semibold" color="ink" mb="1.5" fontFamily="mono">
        {name}
      </Text>
      <SimpleGrid columns={{ base: 6, md: 11 }} gap="2">
        {shades.map((s) => (
          <Swatch key={s} token={`${name}.${s}`} label={String(s)} sub={raw[name]?.[s]} />
        ))}
      </SimpleGrid>
    </Box>
  );
}

export function BrandTokens() {
  return (
    <BothModes>
      {(m) => (
        <Stack gap="4">
          <SimpleGrid columns={{ base: 4, md: 4 }} gap="2">
            {(Object.keys(brandSemantic) as (keyof typeof brandSemantic)[]).map((k) => (
              <Swatch key={k} token={`brand.${k}`} label={`brand.${k}`} sub={pick(brandSemantic[k], m)} />
            ))}
          </SimpleGrid>
          <HStack gap="2" wrap="wrap">
            <Button size="sm" colorPalette="brand">
              Solid
            </Button>
            <Button size="sm" colorPalette="brand" variant="subtle">
              Subtle
            </Button>
            <Button size="sm" colorPalette="brand" variant="outline">
              Outline
            </Button>
            <Button size="sm" colorPalette="brand" variant="ghost">
              Ghost
            </Button>
          </HStack>
          <Text fontSize="xs" color="ink.muted">
            White on brand.solid: {contrastRatio('#ffffff', pick(brandSemantic.solid, m)).toFixed(2)}:1
          </Text>
        </Stack>
      )}
    </BothModes>
  );
}

export function PageTokens() {
  return (
    <BothModes>
      {(m) => (
        <Stack gap="3">
          <SimpleGrid columns={5} gap="2">
            {(Object.keys(surfaces) as (keyof typeof surfaces)[]).map((k) => {
              const token = k === 'muted' ? 'ink.muted' : k;
              return <Swatch key={k} token={token} label={token} sub={pick(surfaces[k], m)} />;
            })}
          </SimpleGrid>
          <Box bg="surface" borderWidth="1px" borderColor="border" rounded="md" p="3">
            <Text color="ink" fontSize="sm">
              ink on surface
            </Text>
            <Text color="ink.muted" fontSize="sm">
              ink.muted on surface
            </Text>
            <Text color="brand.fg" fontSize="sm">
              brand.fg on surface
            </Text>
          </Box>
        </Stack>
      )}
    </BothModes>
  );
}

export function StatusTokens() {
  return (
    <BothModes>
      {() => (
        <Stack gap="3">
          <HStack gap="2" wrap="wrap">
            {statuses.map((s) => (
              <StatusBadge key={s} status={s} />
            ))}
          </HStack>
          <Text fontSize="xs" color="ink.muted" fontFamily="mono">
            {statuses.map((s) => `${s} → ${statusPalette[s]}`).join(' · ')}
          </Text>
        </Stack>
      )}
    </BothModes>
  );
}

export function ChartTokens() {
  return (
    <BothModes>
      {(m) => (
        <SimpleGrid columns={{ base: 4, md: 8 }} gap="2">
          {Object.entries(chart).map(([k, v]) => (
            <Swatch key={k} token={`chart.${k}`} label={`chart.${k}`} sub={pick(v, m)} />
          ))}
        </SimpleGrid>
      )}
    </BothModes>
  );
}
