import { Box, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { iconNames, SanIcon, SearchInput, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';

// The kit's icon map as a searchable grid, and SanIcon's sizes and colours.

function IconGrid() {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const names = iconNames.filter((n) => n.toLowerCase().includes(q));
  return (
    <Stack gap="4">
      <Box maxW="sm">
        <SearchInput value={query} onValueChange={({ value }) => setQuery(value)} data-testid="icon-search" />
      </Box>
      <SimpleGrid minChildWidth="120px" gap="3">
        {names.map((name) => (
          <Stack
            key={name}
            gap="2"
            align="center"
            py="3"
            rounded="lg"
            borderWidth="1px"
            borderColor="border"
            bg="surface"
            data-testid="icon-cell"
          >
            <SanIcon name={name} size="lg" color="brand.fg" />
            <Text fontFamily="mono" fontSize="xs" color="ink">
              {name}
            </Text>
          </Stack>
        ))}
      </SimpleGrid>
    </Stack>
  );
}

const meta = {
  title: 'Foundations/Icons',
  component: SanIcon,
  args: { name: 'run', size: 'md' },
  argTypes: {
    name: { control: 'select', options: [...iconNames] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg', 'inherit'] },
  },
} satisfies Meta<typeof SanIcon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const svg = canvasElement.querySelector('svg');
    await expect(svg).not.toBeNull();
    await expect(svg).toHaveAttribute('aria-hidden', 'true');
    await expect(svg).toHaveAttribute('stroke-width', '2');
    await expect(svg?.getBoundingClientRect().width).toBe(20);
  },
};

export const Grid: Story = {
  render: () => <IconGrid />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByTestId('icon-cell')).toHaveLength(iconNames.length);
    await userEvent.type(canvas.getByRole('searchbox'), 'delete');
    await waitFor(() => expect(canvas.getAllByTestId('icon-cell')).toHaveLength(1));
    await expect(canvas.getByText('delete')).toBeVisible();
  },
};

export const Sizes: Story = {
  render: () => (
    <HStack gap="6" align="end">
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <Text key={size} as="span" fontSize={size} display="inline-flex" alignItems="center" gap="1.5">
          <SanIcon name="workflow" size={size} data-testid={`icon-${size}`} /> {size}
        </Text>
      ))}
      <Text as="span" fontSize="2xl" display="inline-flex" alignItems="center" gap="1.5">
        <SanIcon name="workflow" size="inherit" data-testid="icon-inherit" /> inherit
      </Text>
    </HStack>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const width = (id: string) => canvas.getByTestId(id).getBoundingClientRect().width;
    await expect(width('icon-sm')).toBe(16);
    await expect(width('icon-md')).toBe(20);
    await expect(width('icon-lg')).toBe(24);
    await expect(width('icon-inherit')).toBe(24);
  },
};

function StatusIcons() {
  const { t } = useT();
  return (
    <HStack gap="4" color="ink">
      <SanIcon name="info" data-testid="inherit" />
      <SanIcon name="passed" color="fg.success" label={t('status.passed')} />
      <SanIcon name="failed" color="fg.error" label={t('status.failed')} />
      <SanIcon name="warning" color="fg.warning" label={t('status.warning')} />
      <SanIcon name="workflow" color="brand.fg" />
    </HStack>
  );
}

export const Colours: Story = {
  render: () => <StatusIcons />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('img', { name: 'Failed' })).toBeVisible();
    const inherit = canvas.getByTestId('inherit');
    await expect(getComputedStyle(inherit).color).toBe(getComputedStyle(inherit.parentElement as Element).color);
  },
};
