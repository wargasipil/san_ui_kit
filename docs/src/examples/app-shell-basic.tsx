import { Badge, Box, Button, SimpleGrid, Stack } from '@chakra-ui/react';
import { AppShell, type NavItem, notify, PageHeader, Stat } from '@wargasipil/san-ui-kit';
import { ActivityIcon, LayoutDashboardIcon, ListChecksIcon, SettingsIcon } from 'lucide-react';
import { useState } from 'react';

// Apps bring their own icon; the kit ships none.
function AppIcon() {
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
  { id: 'settings', label: 'Settings', icon: <SettingsIcon />, href: '#settings' },
];

export default function AppShellBasic() {
  const [active, setActive] = useState('runs');
  return (
    <AppShell
      appName="Demo Tool"
      icon={<AppIcon />}
      nav={nav}
      activeId={active}
      onNavigate={(item, e) => {
        // Route on the client instead of following href.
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
        title={nav.find((n) => n.id === active)?.label}
        description="The header, the sidebar and the switches come from AppShell."
        actions={
          <Button size="sm" colorPalette="brand" onClick={() => notify('Saved', 'success')}>
            Save
          </Button>
        }
      />
      <Stack gap="4">
        <SimpleGrid columns={{ base: 1, md: 3 }} gap="4">
          <Stat label="Runs today" value="1,284" delta="+12.5%" trend="up" />
          <Stat label="Failed" value="7" delta="-3" trend="down" goodWhen="down" />
          <Stat label="Median duration" value="1.42" unit="s" />
        </SimpleGrid>
      </Stack>
    </AppShell>
  );
}
