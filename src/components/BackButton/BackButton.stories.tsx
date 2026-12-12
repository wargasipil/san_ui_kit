import type { Meta, StoryObj } from '@storybook/react-vite';
import { BackButton } from '@wargasipil/san-ui-kit';
import { expect, fn, userEvent, within } from 'storybook/test';
import { useStoryArgs } from '../../../fixtures/storyText';

const meta = {
  title: 'Components/BackButton',
  component: BackButton,
  args: { onClick: fn() },
  // The English texts of the args show in the story's language.
  render: function Render(args) {
    return <BackButton {...useStoryArgs(args)} />;
  },
} satisfies Meta<typeof BackButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Back' });
    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};

// AsLink: with href the arrow is a link.
export const AsLink: Story = {
  args: { href: '#runs', onClick: undefined },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('link', { name: 'Back' })).toHaveAttribute('href', '#runs');
  },
};

export const Translated: Story = {
  args: { translations: { label: 'Back to runs' } },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button', { name: 'Back to runs' })).toBeVisible();
  },
};
