import { Button } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { PlusIcon } from 'lucide-react';
import { expect, within } from 'storybook/test';
import { PageHeader } from '../src';

const meta = {
  title: 'Components/PageHeader',
  component: PageHeader,
  args: { title: 'Workflows' },
} satisfies Meta<typeof PageHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const TitleOnly: Story = {};

export const WithDescription: Story = {
  args: { description: 'Every workflow in this folder, newest first.' },
};

export const WithActions: Story = {
  args: {
    description: 'Every workflow in this folder, newest first.',
    actions: (
      <>
        <Button variant="outline" size="sm">
          Import
        </Button>
        <Button colorPalette="brand" size="sm">
          <PlusIcon />
          New workflow
        </Button>
      </>
    ),
  },
};

export const WithBackLink: Story = {
  args: {
    title: 'Nightly import',
    description: 'Run #128 · started 2 minutes ago',
    back: { label: 'All runs', onClick: (e) => e.preventDefault() },
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByTestId('page-back')).toHaveTextContent('All runs');
  },
};

export const LongTitle: Story = {
  args: {
    title: 'A very long page title that has to wrap onto a second line on narrow screens without pushing the actions away',
    description: 'The actions move below the title on small screens.',
    actions: (
      <Button colorPalette="brand" size="sm">
        Save
      </Button>
    ),
    back: { href: '#' },
  },
};
