import { Button } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { FolderPlusIcon, SearchXIcon } from 'lucide-react';
import { expect, within } from 'storybook/test';
import { EmptyState } from '../src';

const meta = {
  title: 'Components/EmptyState',
  component: EmptyState,
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Nothing here yet')).toBeVisible();
  },
};

export const WithAction: Story = {
  args: {
    icon: <FolderPlusIcon />,
    title: 'No projects yet',
    description: 'Add a folder to start tracking its acceptance checks.',
    action: (
      <Button colorPalette="brand" size="sm">
        Add project
      </Button>
    ),
  },
};

export const NoResults: Story = {
  args: {
    size: 'sm',
    icon: <SearchXIcon />,
    title: 'Nothing matches “zebra”',
    description: 'Try another search.',
  },
};

export const Large: Story = {
  args: { size: 'lg', title: 'Your inbox is clear', description: 'New messages show up here.' },
};
