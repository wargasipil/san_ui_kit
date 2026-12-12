import { Button } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { EmptyState, type EmptyStateRootProps, icons } from '@wargasipil/san-ui-kit';
import { FolderPlusIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { expect, within } from 'storybook/test';
import { Tx, useStoryArgs } from '../../../fixtures/storyText';

interface DemoProps extends Pick<EmptyStateRootProps, 'size' | 'translations'> {
  icon?: ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
}

// A small wrapper so the story controls can set the parts' contents; their
// English texts show in the story's language.
function Demo(props: DemoProps) {
  const { size, icon, title, description, action, translations } = useStoryArgs(props);
  return (
    <EmptyState.Root size={size} translations={translations}>
      <EmptyState.Indicator>{icon}</EmptyState.Indicator>
      <EmptyState.Title>{title}</EmptyState.Title>
      {description && <EmptyState.Description>{description}</EmptyState.Description>}
      {action && <EmptyState.Actions>{action}</EmptyState.Actions>}
    </EmptyState.Root>
  );
}

const meta = {
  title: 'Components/EmptyState',
  component: Demo,
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
} satisfies Meta<typeof Demo>;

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
        <Tx k="story.empty.addProject" />
      </Button>
    ),
  },
};

export const NoResults: Story = {
  args: {
    size: 'sm',
    icon: <icons.noResults />,
    title: 'Nothing matches “zebra”',
    description: 'Try another search.',
  },
};

export const Large: Story = {
  args: { size: 'lg', title: 'Your inbox is clear', description: 'New messages show up here.' },
};

// Translated: the translations prop replaces the default title for this one state.
export const Translated: Story = {
  args: { translations: { title: 'No orders today' } },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('No orders today')).toBeVisible();
  },
};
