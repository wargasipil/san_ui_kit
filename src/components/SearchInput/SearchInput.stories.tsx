import { Stack } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { SearchInput, useT } from '@wargasipil/san-ui-kit';
import { expect, fn, userEvent, within } from 'storybook/test';
import type { StoryKey } from '../../../fixtures/storyMessages';
import { useStoryArgs } from '../../../fixtures/storyText';

const meta = {
  title: 'Components/SearchInput',
  component: SearchInput,
  args: { onValueChange: fn() },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
  // The English texts of the args show in the story's language.
  render: function Render(args) {
    return <SearchInput {...useStoryArgs(args)} />;
  },
  decorators: [(Story) => <Stack maxW="sm">{Story()}</Stack>],
} satisfies Meta<typeof SearchInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const input = within(canvasElement).getByRole('searchbox', { name: 'Search' });
    await userEvent.type(input, 'runs');
    await expect(input).toHaveValue('runs');
    await expect(args.onValueChange).toHaveBeenLastCalledWith({ value: 'runs' });
  },
};

function SearchSizes() {
  const { t } = useT<StoryKey>();
  return (
    <Stack gap="3">
      <SearchInput size="sm" translations={{ label: t('story.search.small') }} />
      <SearchInput size="md" translations={{ label: t('story.search.medium') }} />
      <SearchInput size="lg" translations={{ label: t('story.search.large') }} />
    </Stack>
  );
}

export const Sizes: Story = {
  render: () => <SearchSizes />,
};

export const Translated: Story = {
  args: { translations: { label: 'Search menu', placeholder: 'Page name…' } },
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('searchbox', { name: 'Search menu' });
    await expect(input).toHaveAttribute('placeholder', 'Page name…');
  },
};
