import { HStack, Text } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { LanguageSwitch, ThemeSwitch, useColorMode, useT } from '../src';

function Switches() {
  const { setting, mode } = useColorMode();
  const { t, lang } = useT();
  return (
    <HStack gap="3">
      <ThemeSwitch />
      <LanguageSwitch />
      <Text fontSize="sm" color="ink.muted" data-testid="state">
        {t('theme.label')}: {setting} ({mode}) · {t('lang.label')}: {lang}
      </Text>
    </HStack>
  );
}

const meta = {
  title: 'Layout/Switches',
  component: Switches,
} satisfies Meta<typeof Switches>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const OpenThemeMenu: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByTestId('theme-switch'));
    const items = await within(document.body).findAllByRole('menuitemradio');
    await expect(items).toHaveLength(3);
  },
};

export const OpenLanguageMenu: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByTestId('language-switch'));
    const item = await within(document.body).findByRole('menuitemradio', { name: 'English' });
    await waitFor(() => expect(item).toBeVisible());
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(within(document.body).queryByRole('menu')).toBeNull());
  },
};
