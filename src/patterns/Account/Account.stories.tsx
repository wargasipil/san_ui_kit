import { HStack } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { AccountMenu, AccountPage, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { demoAccount, demoAccountLinks, demoNotificationTypes, withChoices } from '../../../fixtures/shell';
import type { StoryKey } from '../../../fixtures/storyMessages';

interface DemoProps {
  part: 'menu' | 'page';
  onSignOut?(): void;
  onAccountOpen?(): void;
  loading?: boolean;
}

function Demo({ part, onSignOut, onAccountOpen, loading }: DemoProps) {
  const { t } = useT<StoryKey>();
  const [choices, setChoices] = useState<Record<string, boolean>>({});
  if (part === 'menu') {
    return (
      <HStack justify="flex-end" minH="26rem" align="flex-start">
        <AccountMenu
          account={demoAccount}
          onAccountOpen={() => onAccountOpen?.()}
          notificationsHref="#notifications"
          onSignOut={onSignOut}
        />
      </HStack>
    );
  }
  return (
    <AccountPage
      account={loading ? undefined : demoAccount}
      loading={loading}
      notificationTypes={withChoices(demoNotificationTypes(t), choices)}
      onNotificationTypeChange={({ value, enabled }) => setChoices((all) => ({ ...all, [value]: enabled }))}
      links={demoAccountLinks(t)}
      onSignOut={onSignOut}
      maxW="960px"
    />
  );
}

const meta = {
  title: 'Patterns/Account',
  component: Demo,
  args: { part: 'page', onSignOut: fn(), onAccountOpen: fn() },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;
const body = () => within(document.body);

// The Account page: profile, Appearance, Notifications, Account rows, Sign out.
export const Page: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole('heading', { level: 1 })).toHaveTextContent('Account');
    await expect(c.getByTestId('account-profile')).toHaveTextContent('SanSantoso Heri · admin');
    await expect(c.getByTestId('account-profile').querySelector('svg')).not.toBeNull();
    await expect(c.getByTestId('account-row-devices')).toHaveTextContent('Signed-in devices2');
    const sw = within(c.getByTestId('account-switch-run-done')).getByRole('checkbox');
    await expect(sw).not.toBeChecked();
    await userEvent.click(c.getByTestId('account-switch-run-done'));
    await waitFor(() => expect(sw).toBeChecked());
  },
};

// The theme and language controls change SanProvider's mode and language.
export const PageAppearance: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(within(c.getByTestId('account-language')).getByText('ID'));
    await waitFor(() => expect(c.getByRole('heading', { level: 1 })).toHaveTextContent('Akun'));
    await expect(c.getByTestId('account-appearance')).toHaveTextContent('Tampilan');
    await expect(c.getByTestId('account-theme')).toHaveTextContent('TerangGelapSistem');
    await userEvent.click(within(c.getByTestId('account-language')).getByText('EN'));
    await waitFor(() => expect(c.getByRole('heading', { level: 1 })).toHaveTextContent('Account'));
  },
};

// Sign out asks first.
export const PageSignOut: Story = {
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByTestId('account-sign-out'));
    const dialog = await body().findByRole('alertdialog');
    await expect(dialog).toHaveTextContent('Sign out?');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Sign out' }));
    await waitFor(() => expect(args.onSignOut).toHaveBeenCalledOnce());
  },
};

// Desktop: the person icon opens the short menu.
export const Menu: Story = {
  args: { part: 'menu' },
  globals: { viewport: { value: 'desktop', isRotated: false } },
  play: async ({ canvasElement, args }) => {
    const trigger = within(canvasElement).getByTestId('account-menu');
    await expect(trigger).toHaveAccessibleName('Account menu: San');
    await userEvent.click(trigger);
    const account = await body().findByTestId('account-menu-account');
    await waitFor(() => expect(account).toBeVisible());
    await expect(body().getByTestId('account-menu-notifications')).toHaveAttribute('href', '#notifications');
    await expect(body().getByTestId('account-menu-theme')).toHaveTextContent(/Theme(Light|Dark)/);
    await expect(body().getByTestId('account-menu-language')).toHaveTextContent('LanguageEN');
    await userEvent.click(account);
    await expect(args.onAccountOpen).toHaveBeenCalledOnce();
  },
};

// Loading: the profile card and the notification switches are skeletons;
// the title and Appearance (local settings) show at once.
export const PageLoading: Story = {
  args: { loading: true },
  globals: { viewport: { value: 'phone', isRotated: false } },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole('heading', { level: 1 })).toHaveTextContent('Account');
    await waitFor(() => expect(c.getByTestId('account-profile-skeleton')).toBeVisible());
    await expect(c.getAllByTestId('account-row-skeleton').length).toBeGreaterThan(0);
    await expect(c.getByTestId('account-appearance')).toBeVisible();
  },
};
