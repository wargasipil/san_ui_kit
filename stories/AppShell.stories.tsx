import { Badge, Box, Button, SimpleGrid, Stack } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ActivityIcon, BookOpenIcon, LayoutDashboardIcon, ListChecksIcon, SettingsIcon } from 'lucide-react';
import { useState } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { AppShell, type NavItem, notify, PageHeader, Stat } from '../src';
import { makeRuns } from './data';
import { RunsTable } from './runsTable';

// A stand-in app icon (apps bring their own; the kit ships none).
function DemoIcon() {
  return (
    <svg viewBox="0 0 128 128" width="28" height="28" aria-hidden="true">
      <rect width="128" height="128" rx="28" fill="#3c4043" />
      <path d="M36 70l20 20 36-48" fill="none" stroke="#fff" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const nav: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboardIcon />, href: '#dashboard' },
  {
    id: 'runs',
    label: 'Runs',
    icon: <ActivityIcon />,
    href: '#runs',
    badge: (
      <Badge size="sm" colorPalette="brand" variant="subtle">
        95
      </Badge>
    ),
  },
  { id: 'checks', label: 'Checks', icon: <ListChecksIcon />, href: '#checks' },
  { id: 'docs', label: 'Docs', icon: <BookOpenIcon />, href: '#docs' },
  { id: 'settings', label: 'Settings', icon: <SettingsIcon />, href: '#settings' },
];

function Demo({ selected = [] as string[] }) {
  const [active, setActive] = useState('runs');
  return (
    <AppShell
      appName="Demo Tool"
      icon={<DemoIcon />}
      nav={nav}
      activeId={active}
      onNavigate={(item, e) => {
        e.preventDefault();
        setActive(item.id);
      }}
      sidebarFooter={
        <Box fontSize="xs" color="ink.muted">
          v0.1.0
        </Box>
      }
    >
      <PageHeader
        title="Runs"
        description="Every run of every workflow, newest first."
        actions={
          <Button size="sm" variant="outline" onClick={() => notify('Export started', 'info', 'The file downloads when ready.')}>
            Export
          </Button>
        }
      />
      <Stack gap="6">
        <SimpleGrid columns={{ base: 1, sm: 2, xl: 4 }} gap="4">
          <Stat label="Runs today" value="1,284" delta="+12.5%" trend="up" />
          <Stat label="Failed" value="7" delta="-3" trend="down" goodWhen="down" />
          <Stat label="Median duration" value="1.42" unit="s" />
          <Stat label="Cost" value="48.2" unit="M IDR" />
        </SimpleGrid>
        <RunsTable initialRows={makeRuns(95)} selectable defaultSelected={selected} />
      </Stack>
    </AppShell>
  );
}

const meta = {
  title: 'Layout/AppShell',
  component: Demo,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithDataTable: Story = {
  args: { selected: ['run-0095', 'run-0093', 'run-0090'] },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getAllByTestId('nav-runs')[0]).toHaveAttribute('aria-current', 'page');
    await expect(c.getByTestId('delete-selected')).toHaveTextContent('Delete selected (3)');
  },
};

export const Navigation: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getAllByTestId('nav-checks')[0]);
    await expect(c.getAllByTestId('nav-checks')[0]).toHaveAttribute('aria-current', 'page');
  },
};

export const ThemeAndLanguage: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const body = within(document.body);
    await userEvent.click(c.getByTestId('language-switch'));
    await userEvent.click(await body.findByRole('menuitemradio', { name: 'Bahasa Indonesia' }));
    await waitFor(() => expect(c.getByTestId('delete-all')).toHaveTextContent('Hapus semua'));
    await userEvent.click(c.getByTestId('language-switch'));
    await userEvent.click(await body.findByRole('menuitemradio', { name: 'English' }));
    await waitFor(() => expect(c.getByTestId('delete-all')).toHaveTextContent('Delete all'));
  },
};

export const Toast: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole('button', { name: 'Export' }));
    const title = await within(document.body).findByText('Export started');
    await waitFor(() => expect(title).toBeVisible());
  },
};

// Narrow: the sidebar becomes a drawer behind the menu button.
// (The test browser is phone-sized, so the menu button is shown there.)
export const Narrow: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  play: async ({ canvasElement }) => {
    const open = within(canvasElement).getByTestId('nav-open');
    if (getComputedStyle(open).display === 'none') return;
    await userEvent.click(open);
    const drawer = await within(document.body).findByRole('dialog');
    await userEvent.click(within(drawer).getByTestId('nav-settings'));
    await waitFor(() => expect(within(document.body).queryByRole('dialog')).toBeNull());
    await expect(within(canvasElement).getAllByTestId('nav-settings')[0]).toHaveAttribute('aria-current', 'page');
  },
};

export const NoNavigation: Story = {
  render: () => (
    <AppShell appName="Side panel" icon={<DemoIcon />}>
      <PageHeader title="Hello" description="An app without a sidebar." />
    </AppShell>
  ),
};
