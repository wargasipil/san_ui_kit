import { Box, Button, Flex, Heading, HStack, SimpleGrid, Stack, Text, Theme } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { expect, within } from 'storybook/test';
import {
  brand,
  brandSemantic,
  chart,
  contrastRatio,
  gray,
  type Pair,
  StatusBadge,
  statuses,
  surfaces,
  useColorMode,
  useT,
} from '@wargasipil/san-ui-kit';
import type { StoryKey } from '../../fixtures/storyMessages';

// Every palette and semantic token of the kit. "Current" follows the
// toolbar's theme; "Light and dark" shows both modes side by side.

const shades = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
const chakraPalettes = ['brand', 'gray', 'green', 'red', 'orange', 'blue'] as const;
const raw: Partial<Record<(typeof chakraPalettes)[number], Record<number, string>>> = { brand, gray };

function Swatch({ token, label, sub }: { token: string; label: string; sub?: string }) {
  return (
    <Stack gap="1" minW="0">
      <Box h="10" rounded="md" bg={token} borderWidth="1px" borderColor="border" />
      <Text fontSize="xs" fontWeight="medium" color="ink" truncate>
        {label}
      </Text>
      {sub && (
        <Text fontSize="xs" color="ink.muted" fontFamily="mono" truncate>
          {sub}
        </Text>
      )}
    </Stack>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Stack gap="3">
      <Heading as="h2" size="md" color="ink">
        {title}
      </Heading>
      {children}
    </Stack>
  );
}

function Tokens({ mode }: { mode: 'light' | 'dark' }) {
  const { t } = useT<StoryKey>();
  const i = mode === 'dark' ? 1 : 0;
  const pick = (p: Pair) => p[i];
  return (
    <Stack gap="8" data-testid={`tokens-${mode}`}>
      <Section title={t('story.tokens.palettes')}>
        <Stack gap="3">
          {chakraPalettes.map((p) => (
            <Box key={p}>
              <Text fontSize="sm" fontWeight="semibold" color="ink" mb="1">
                {p}
              </Text>
              <SimpleGrid columns={{ base: 6, md: 11 }} gap="2">
                {shades.map((s) => (
                  <Swatch key={s} token={`${p}.${s}`} label={String(s)} sub={raw[p]?.[s]} />
                ))}
              </SimpleGrid>
            </Box>
          ))}
        </Stack>
      </Section>

      <Section title={t('story.tokens.brand')}>
        <SimpleGrid columns={{ base: 3, md: 7 }} gap="2">
          {(Object.keys(brandSemantic) as (keyof typeof brandSemantic)[]).map((k) => (
            <Swatch key={k} token={`brand.${k}`} label={`brand.${k}`} sub={pick(brandSemantic[k])} />
          ))}
        </SimpleGrid>
        <HStack gap="3" wrap="wrap">
          <Button colorPalette="brand">{t('story.tokens.solid')}</Button>
          <Button colorPalette="brand" variant="subtle">
            {t('story.tokens.subtle')}
          </Button>
          <Button colorPalette="brand" variant="outline">
            {t('story.tokens.outline')}
          </Button>
          <Button colorPalette="brand" variant="ghost">
            {t('story.tokens.ghost')}
          </Button>
          <Text fontSize="sm" color="ink.muted" data-testid="solid-contrast">
            {t('story.tokens.contrast', { ratio: contrastRatio('#ffffff', pick(brandSemantic.solid)).toFixed(2) })}
          </Text>
        </HStack>
      </Section>

      <Section title={t('story.tokens.page')}>
        <SimpleGrid columns={{ base: 3, md: 5 }} gap="2">
          {(Object.keys(surfaces) as (keyof typeof surfaces)[]).map((k) => (
            <Swatch
              key={k}
              token={k === 'muted' ? 'ink.muted' : k}
              label={k === 'muted' ? 'ink.muted' : k}
              sub={pick(surfaces[k])}
            />
          ))}
        </SimpleGrid>
        <Box bg="surface" borderWidth="1px" borderColor="border" rounded="md" p="4">
          <Text color="ink">{t('story.tokens.ink')}</Text>
          <Text color="ink.muted" fontSize="sm">
            {t('story.tokens.muted')}
          </Text>
          <Text color="brand.fg" fontSize="sm">
            {t('story.tokens.brandText')}
          </Text>
        </Box>
      </Section>

      <Section title={t('story.tokens.statuses')}>
        <HStack gap="2" wrap="wrap">
          {statuses.map((s) => (
            <StatusBadge key={s} status={s} />
          ))}
        </HStack>
      </Section>

      <Section title={t('story.tokens.chart')}>
        <SimpleGrid columns={{ base: 4, md: 8 }} gap="2">
          {Object.entries(chart).map(([k, v]) => (
            <Swatch key={k} token={`chart.${k}`} label={`chart.${k}`} sub={v[i]} />
          ))}
        </SimpleGrid>
      </Section>
    </Stack>
  );
}

function Current() {
  const { mode } = useColorMode();
  return <Tokens mode={mode} />;
}

function LightAndDark() {
  const { t } = useT();
  return (
    <Flex gap="0" direction={{ base: 'column', xl: 'row' }}>
      {(['light', 'dark'] as const).map((m) => (
        <Theme key={m} appearance={m} hasBackground flex="1" p="6" bg="page" color="ink">
          <Heading as="h2" size="lg" mb="4" color="ink">
            {t(m === 'light' ? 'theme.light' : 'theme.dark')}
          </Heading>
          <Tokens mode={m} />
        </Theme>
      ))}
    </Flex>
  );
}

const meta = {
  title: 'Theme/Tokens',
  component: Current,
} satisfies Meta<typeof Current>;

export default meta;
type Story = StoryObj<typeof meta>;

export const CurrentMode: Story = {
  play: async ({ canvasElement }) => {
    const text = within(canvasElement).getByTestId('solid-contrast').textContent ?? '';
    const ratio = Number(/([\d.]+):1/.exec(text)?.[1]);
    await expect(ratio).toBeGreaterThanOrEqual(4.5);
  },
};

export const LightAndDarkSideBySide: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => <LightAndDark />,
};
