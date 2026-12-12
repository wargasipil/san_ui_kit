import { HStack, Text } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { type Lang, LanguageSwitch, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';

function State() {
  const { t, lang } = useT();
  return (
    <Text fontSize="sm" color="ink.muted" data-testid="state">
      {t('lang.label')}: {lang}
    </Text>
  );
}

const meta = {
  title: 'Components/LanguageSwitch',
  component: LanguageSwitch,
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
  decorators: [
    (Story) => (
      <HStack gap="3">
        {Story()}
        <State />
      </HStack>
    ),
  ],
} satisfies Meta<typeof LanguageSwitch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const OpenMenu: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByTestId('language-switch'));
    const item = await within(document.body).findByRole('menuitemradio', { name: 'English' });
    await waitFor(() => expect(item).toBeVisible());
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(within(document.body).queryByRole('menu')).toBeNull());
  },
};

export const SwitchLanguage: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByTestId('language-switch'));
    await userEvent.click(await within(document.body).findByRole('menuitemradio', { name: 'Bahasa Indonesia' }));
    await waitFor(() => expect(c.getByTestId('state')).toHaveTextContent('Bahasa: id'));
    await userEvent.click(c.getByTestId('language-switch'));
    await userEvent.click(await within(document.body).findByRole('menuitemradio', { name: 'English' }));
    await waitFor(() => expect(c.getByTestId('state')).toHaveTextContent('Language: en'));
  },
};

// Controlled: value and onValueChange keep the choice in the story, not in SanProvider.
function ControlledSwitch() {
  const [value, setValue] = useState<Lang>('id');
  return (
    <HStack gap="3">
      <LanguageSwitch value={value} onValueChange={(d) => setValue(d.value)} />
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
    await expect(c.getAllByTestId('language-switch')[0]).toHaveTextContent('ID');
  },
};
