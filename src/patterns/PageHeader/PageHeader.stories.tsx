import { Button } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { icons, PageHeader, type PageHeaderRootProps } from '@wargasipil/san-ui-kit';
import type { ReactNode } from 'react';
import { expect, within } from 'storybook/test';
import { Tx, useStoryArgs } from '../../../fixtures/storyText';

interface DemoProps extends Pick<PageHeaderRootProps, 'size'> {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  back?: ReactNode | true;
  backHref?: string;
}

// A small wrapper so the story controls can set the parts' contents; their
// English texts show in the story's language.
function Demo(props: DemoProps) {
  const { size, title, description, actions, back, backHref } = useStoryArgs(props);
  return (
    <PageHeader.Root size={size}>
      {back && (
        <PageHeader.Back href={backHref} onClick={(e) => e.preventDefault()}>
          {back === true ? undefined : back}
        </PageHeader.Back>
      )}
      <PageHeader.Title>{title}</PageHeader.Title>
      {description && <PageHeader.Description>{description}</PageHeader.Description>}
      {actions && <PageHeader.Actions>{actions}</PageHeader.Actions>}
    </PageHeader.Root>
  );
}

const meta = {
  title: 'Patterns/PageHeader',
  component: Demo,
  args: { title: 'Workflows' },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const TitleOnly: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('heading', { level: 1 })).toHaveTextContent('Workflows');
  },
};

export const WithDescription: Story = {
  args: { description: 'Every workflow in this folder, newest first.' },
};

export const WithActions: Story = {
  args: {
    description: 'Every workflow in this folder, newest first.',
    actions: (
      <>
        <Button variant="outline" size="sm">
          <Tx k="story.common.import" />
        </Button>
        <Button colorPalette="brand" size="sm">
          <icons.add />
          <Tx k="story.header.newWorkflow" />
        </Button>
      </>
    ),
  },
};

export const WithBackLink: Story = {
  args: {
    title: 'Nightly import',
    description: 'Run #128 · started 2 minutes ago',
    back: 'All runs',
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByTestId('page-back')).toHaveTextContent('All runs');
  },
};

export const DefaultBackLabel: Story = {
  args: { title: 'Nightly import', back: true },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByTestId('page-back')).toHaveTextContent('Back');
  },
};

export const LongTitle: Story = {
  args: {
    title: 'A very long page title that has to wrap onto a second line on narrow screens without pushing the actions away',
    description: 'The actions move below the title on small screens.',
    actions: (
      <Button colorPalette="brand" size="sm">
        <Tx k="story.common.save" />
      </Button>
    ),
    back: true,
  },
};

export const Sizes: Story = {
  render: () => (
    <>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <PageHeader.Root key={size} size={size}>
          <PageHeader.Title as="h2">
            <Tx k="story.header.size" vars={{ size }} />
          </PageHeader.Title>
          <PageHeader.Description>
            <Tx k="story.header.sizeHint" />
          </PageHeader.Description>
        </PageHeader.Root>
      ))}
    </>
  ),
};
