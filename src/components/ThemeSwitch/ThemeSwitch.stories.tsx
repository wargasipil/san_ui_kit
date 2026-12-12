import { HStack, Text } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { type ColorModeSetting, ThemeSwitch, useColorMode } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { useStoryArgs } from '../../../fixtures/storyText';

function State() {
  const { setting, mode } = useColorMode();
  return (
    <Text fontSize="sm" color="ink.muted" data-testid="state">
      {setting} ({mode})
    </Text>
  );
}

const meta = {
  title: 'Components/ThemeSwitch',
  component: ThemeSwitch,
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
  // The English texts of the args show in the story's language.
  render: function Render(args) {
    return <ThemeSwitch {...useStoryArgs(args)} />;
  },
  decorators: [
    (Story) => (
      <HStack gap="3">
        {Story()}
        <State />
      </HStack>
    ),
  ],
} satisfies Meta<typeof ThemeSwitch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const OpenMenu: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByTestId('theme-switch'));
    const items = await within(document.body).findAllByRole('menuitemradio');
    await expect(items).toHaveLength(3);
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(within(document.body).queryByRole('menu')).toBeNull());
  },
};

export const Sizes: Story = {
  render: () => (
    <HStack gap="2">
      <ThemeSwitch size="sm" />
      <ThemeSwitch size="md" />
      <ThemeSwitch size="lg" />
    </HStack>
  ),
};

// Controlled: value and onValueChange keep the choice in the story, not in SanProvider.
function ControlledSwitch() {
  const [value, setValue] = useState<ColorModeSetting>('system');
  return (
    <HStack gap="3">
      <ThemeSwitch value={value} onValueChange={(d) => setValue(d.value)} />
      <Text fontSize="sm" data-testid="controlled">
        {value}
      </Text>
    </HStack>
  );
}

export const Controlled: Story = {
  render: () => <ControlledSwitch />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getAllByTestId('theme-switch')[0]);
    await userEvent.click(await within(document.body).findByRole('menuitemradio', { name: 'Dark' }));
    await waitFor(() => expect(c.getByTestId('controlled')).toHaveTextContent('dark'));
  },
};

export const Translated: Story = {
  args: { translations: { label: 'Appearance' } },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByTestId('theme-switch')).toHaveAttribute('title', 'Appearance');
  },
};
