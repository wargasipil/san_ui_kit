import { Button } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { AppShell, PageHeader, useT } from '@wargasipil/san-ui-kit';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { ShellDemo } from '../../../fixtures/ShellDemo';
import { DemoIcon, demoMenu } from '../../../fixtures/shell';
import type { StoryKey } from '../../../fixtures/storyMessages';

const meta = {
  title: 'Layouts/AppShell',
  component: ShellDemo,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof ShellDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

const desktop = { viewport: { value: 'desktop', isRotated: false } };
const phone = { viewport: { value: 'phone', isRotated: false } };
const body = () => within(document.body);

// Desktop: the full sidebar; the current page's parent is open.
export const Desktop: Story = {
  globals: desktop,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByTestId('nav-runs-failed')).toHaveAttribute('aria-current', 'page');
    await expect(c.getByTestId('nav-runs')).toHaveAttribute('aria-expanded', 'true');
    await expect(c.getByTestId('bottom-bar')).not.toBeVisible();
    await expect(c.getByTestId('page-main-action')).toBeVisible();
    await expect(c.getByTestId('account-menu')).toBeVisible();
  },
};

// Only one parent is open: opening Settings closes Runs; tapping a parent
// only opens or closes it.
export const Accordion: Story = {
  globals: desktop,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByTestId('nav-settings'));
    await expect(c.getByTestId('nav-settings')).toHaveAttribute('aria-expanded', 'true');
    await expect(c.getByTestId('nav-runs')).toHaveAttribute('aria-expanded', 'false');
    await expect(c.queryByTestId('nav-runs-failed')).toBeNull();
    await expect(c.getByTestId('nav-runs')).toHaveAttribute('data-has-current');
    await userEvent.click(c.getByTestId('nav-settings'));
    await expect(c.queryByTestId('nav-connections')).toBeNull();
    await userEvent.click(c.getByTestId('nav-runs'));
    await userEvent.click(c.getByTestId('nav-runs-all'));
    await expect(c.getByTestId('nav-runs-all')).toHaveAttribute('aria-current', 'page');
  },
};

// The sidebar collapses to icons; a parent's pages open in a menu beside it.
export const DesktopCollapsed: Story = {
  globals: desktop,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByTestId('sidebar-collapse'));
    await expect(c.getByTestId('sidebar')).toHaveAttribute('data-collapsed');
    await userEvent.click(c.getByTestId('nav-settings'));
    await userEvent.click(await body().findByTestId('nav-bots'));
    await waitFor(() => expect(c.getByTestId('nav-settings')).toHaveAttribute('data-has-current'));
    await userEvent.click(c.getByTestId('sidebar-collapse'));
    await expect(c.getByTestId('sidebar')).not.toHaveAttribute('data-collapsed');
  },
};

// From md to lg the sidebar starts collapsed.
export const Tablet: Story = {
  globals: { viewport: { value: 'tablet', isRotated: false } },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByTestId('sidebar')).toHaveAttribute('data-collapsed');
  },
};

// Desktop: the person icon opens the account menu; Account opens the page.
export const DesktopAccountMenu: Story = {
  globals: desktop,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByTestId('account-menu')).toHaveAccessibleName('Account menu: San');
    await userEvent.click(c.getByTestId('account-menu'));
    const account = await body().findByTestId('account-menu-account');
    await waitFor(() => expect(account).toBeVisible());
    await expect(body().getByTestId('account-menu-theme')).toHaveTextContent(/Theme(Light|Dark)/);
    await expect(body().getByTestId('account-menu-language')).toHaveTextContent('EN');
    await expect(body().getByTestId('account-menu-sign-out')).toHaveTextContent('Sign out');
    await userEvent.click(account);
    await waitFor(() => expect(c.getByTestId('account-page')).toBeVisible());
  },
};

// Desktop: the bell opens the panel; "See all" opens the Notifications page.
export const DesktopNotifications: Story = {
  globals: desktop,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByTestId('bell')).toHaveAccessibleName('Notifications, 3 unread');
    await userEvent.click(c.getByTestId('bell'));
    await userEvent.click(await body().findByTestId('see-all'));
    await waitFor(() => expect(c.getByTestId('notifications-page')).toBeVisible());
    await userEvent.click(c.getByTestId('bell'));
    const panel = await body().findByTestId('notification-panel');
    await userEvent.click(within(panel).getByTestId('mark-all-read'));
    await waitFor(() => expect(c.queryByTestId('bell-count')).toBeNull());
  },
};

// Phone: the bottom bar names the current page; the page's actions sit in the
// top bar; the top bar's icons are brand coloured.
export const Phone: Story = {
  globals: phone,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByTestId('bottom-bar')).toBeVisible();
    await expect(c.getByTestId('bottom-current')).toHaveTextContent('Failed');
    await expect(c.getByTestId('bottom-account')).toHaveTextContent('Account');
    await expect(c.getByTestId('sidebar')).not.toBeVisible();
    await expect(c.getByTestId('account-menu')).not.toBeVisible();
    await expect(c.getByTestId('top-main-action')).toHaveAccessibleName('Run now');
    await expect(c.getByTestId('page-actions')).not.toBeVisible();
    await expect(c.getAllByTestId('data-card').length).toBeGreaterThan(0);
    // The bell sits right after the app icon, left of the spacer.
    const brand = c.getByTestId('brand').getBoundingClientRect();
    const bell = c.getByTestId('bell').getBoundingClientRect();
    await expect(bell.left).toBeGreaterThan(brand.left);
    await expect(bell.left).toBeLessThan(120);
  },
};

// The middle button opens the menu drawer with the current page's parent open.
export const PhoneMenu: Story = {
  globals: phone,
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByTestId('bottom-menu'));
    const drawer = within(await body().findByTestId('menu-drawer'));
    await expect(drawer.getByTestId('menu-runs')).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(drawer.getByTestId('menu-settings'));
    await expect(drawer.getByTestId('menu-runs')).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(drawer.getByTestId('menu-bots'));
    await waitFor(() => expect(body().queryByTestId('menu-drawer')).toBeNull());
    await expect(within(canvasElement).getByTestId('bottom-current')).toHaveTextContent('Telegram bots');
  },
};

// Searching shows matches from every parent, each with its parent above it.
export const PhoneMenuSearch: Story = {
  globals: phone,
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByTestId('bottom-menu'));
    const drawer = within(await body().findByTestId('menu-drawer'));
    await userEvent.type(drawer.getByTestId('menu-search'), 'conn');
    await expect(drawer.getByTestId('menu-result-remote-browsers')).toHaveTextContent('Browser RemoteConnected browsers');
    await expect(drawer.getByTestId('menu-result-connections')).toHaveTextContent('SettingsConnections');
    await userEvent.type(drawer.getByTestId('menu-search'), 'xyz');
    await expect(drawer.getByRole('status')).toHaveTextContent('No page matches “connxyz”');
  },
};

// The right item opens the Account page; it shows as current there.
export const PhoneAccount: Story = {
  globals: phone,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByTestId('bottom-account'));
    await waitFor(() => expect(c.getByTestId('account-page')).toBeVisible());
    await expect(c.getByTestId('bottom-account')).toHaveAttribute('aria-current', 'page');
    await expect(c.getByTestId('bottom-current')).toHaveTextContent('Failed');
  },
};

// The bell opens the Notifications page on phones (a child page: back arrow).
export const PhoneNotifications: Story = {
  globals: phone,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByTestId('bell'));
    await waitFor(() => expect(c.getByTestId('notifications-page')).toBeVisible());
    await expect(c.getByTestId('top-back')).toBeVisible();
    await userEvent.click(c.getByTestId('top-back'));
    await waitFor(() => expect(c.queryByTestId('notifications-page')).toBeNull());
  },
};

// A child page: a back arrow replaces the app icon; the bell stays.
export const PhoneChildPage: Story = {
  globals: phone,
  args: { page: 'runs-all', view: 'child' },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByTestId('top-back')).toBeVisible();
    await expect(c.getByTestId('brand')).not.toBeVisible();
    await expect(c.getByTestId('bell')).toBeVisible();
    await expect(c.getByTestId('top-main-action')).toHaveAccessibleName('Run again');
    await userEvent.click(c.getByTestId('top-more'));
    const del = await body().findByTestId('top-more-delete');
    await waitFor(() => expect(del).toBeVisible());
  },
};

// A form page with its own Save/Cancel bar hides the bottom bar.
export const PhoneFormPage: Story = {
  globals: phone,
  args: { page: 'connections', view: 'form' },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByTestId('bottom-bar')).not.toBeVisible();
    await expect(c.getByTestId('app-shell')).toHaveAttribute('data-bottom-bar', 'hidden');
  },
};

// On the home page the left item is Home.
export const PhoneHome: Story = {
  globals: phone,
  args: { page: 'home' },
  play: async ({ canvasElement }) => {
    const current = within(canvasElement).getByTestId('bottom-current');
    await expect(current).toHaveTextContent('Home');
    await expect(current).toHaveAttribute('aria-current', 'page');
  },
};

export const PhoneButtonsAreTouchSized: Story = {
  globals: phone,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    for (const id of ['bottom-menu', 'bottom-account', 'bottom-current', 'bell', 'search-open', 'top-main-action']) {
      const r = c.getByTestId(id).getBoundingClientRect();
      await expect(Math.min(r.width, r.height), id).toBeGreaterThanOrEqual(44);
    }
  },
};

export const PhoneSearch: Story = {
  globals: phone,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByTestId('search-open'));
    await waitFor(() => expect(c.getByTestId('search-input')).toBeVisible());
    await userEvent.type(c.getByTestId('search-input'), 'runs{Escape}');
    await waitFor(() => expect(c.getByTestId('search-input')).not.toBeVisible());
  },
};

// A form page is centred and at most 720 px wide.
function FormPage() {
  const { t } = useT<StoryKey>();
  return (
    <AppShell.Root menu={demoMenu(t)} defaultValue="home" sidebarStorageKey={null}>
      <AppShell.TopBar brand={<AppShell.Brand icon={<DemoIcon />}>San Tower</AppShell.Brand>} />
      <AppShell.Sidebar />
      <AppShell.Main>
        <AppShell.Page width="form">
          <PageHeader.Root>
            <PageHeader.Title>{t('story.shell.formPage')}</PageHeader.Title>
            <PageHeader.Description>{t('story.shell.formPageHint')}</PageHeader.Description>
          </PageHeader.Root>
          <Button alignSelf="start">{t('story.common.save')}</Button>
        </AppShell.Page>
      </AppShell.Main>
      <AppShell.BottomBar />
    </AppShell.Root>
  );
}

export const ContentWidths: Story = {
  globals: desktop,
  render: () => <FormPage />,
  play: async ({ canvasElement }) => {
    const page = within(canvasElement).getByTestId('page');
    await expect(page.getBoundingClientRect().width).toBeLessThanOrEqual(720);
  },
};
