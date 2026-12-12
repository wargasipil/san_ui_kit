import { Box, CloseButton, Drawer, Flex, HStack, IconButton, Portal, Stack, Text } from '@chakra-ui/react';
import { MenuIcon } from 'lucide-react';
import { type MouseEvent, type ReactNode, useState } from 'react';
import { useT } from '../i18n/context';
import { LanguageSwitch, ThemeSwitch } from './Switches';

// AppShell is the frame of an app: a header (app icon and name, a right-side
// slot with the theme and language switches), a sidebar navigation that
// turns into a drawer on narrow screens, and the content area.

export interface NavItem {
  id: string;
  label: ReactNode;
  icon?: ReactNode;
  // href renders the item as a link; without it, it is a button.
  href?: string;
  // badge is shown at the end of the item (a count, a StatusBadge).
  badge?: ReactNode;
}

export interface AppShellProps {
  appName: ReactNode;
  // icon is the app's own icon or logo (the kit has none of its own).
  icon?: ReactNode;
  homeHref?: string;
  nav?: NavItem[];
  activeId?: string;
  // onNavigate is called on every item click; call event.preventDefault()
  // to route on the client instead of following href.
  onNavigate?(item: NavItem, event: MouseEvent<HTMLElement>): void;
  headerRight?: ReactNode;
  showThemeSwitch?: boolean;
  showLanguageSwitch?: boolean;
  sidebarFooter?: ReactNode;
  // sidebarWidth in CSS units (default 15rem).
  sidebarWidth?: string;
  children?: ReactNode;
}

function NavList({
  items,
  activeId,
  onNavigate,
}: {
  items: NavItem[];
  activeId?: string;
  onNavigate?(item: NavItem, event: MouseEvent<HTMLElement>): void;
}) {
  return (
    <Stack as="ul" gap="0.5" listStyleType="none" m="0" p="0">
      {items.map((item) => {
        const active = item.id === activeId;
        const common = {
          onClick: (e: MouseEvent<HTMLElement>) => onNavigate?.(item, e),
          'aria-current': active ? ('page' as const) : undefined,
          'data-active': active ? '' : undefined,
          'data-testid': `nav-${item.id}`,
        };
        const content = (
          <>
            {item.icon}
            <Text as="span" flex="1" truncate>
              {item.label}
            </Text>
            {item.badge}
          </>
        );
        return (
          <li key={item.id}>
            <Box
              asChild
              display="flex"
              alignItems="center"
              gap="2.5"
              w="full"
              px="3"
              py="2"
              rounded="md"
              textAlign="start"
              fontSize="sm"
              fontWeight="medium"
              color={active ? 'brand.fg' : 'ink.muted'}
              bg={active ? 'brand.subtle' : 'transparent'}
              textDecoration="none"
              cursor="pointer"
              _hover={{ bg: active ? 'brand.subtle' : 'bg.muted', color: active ? 'brand.fg' : 'ink' }}
              focusRing="outside"
              css={{ '& svg': { width: '1rem', height: '1rem', flexShrink: 0 } }}
            >
              {item.href ? (
                <a href={item.href} {...common}>
                  {content}
                </a>
              ) : (
                <button type="button" {...common}>
                  {content}
                </button>
              )}
            </Box>
          </li>
        );
      })}
    </Stack>
  );
}

export function AppShell({
  appName,
  icon,
  homeHref,
  nav = [],
  activeId,
  onNavigate,
  headerRight,
  showThemeSwitch = true,
  showLanguageSwitch = true,
  sidebarFooter,
  sidebarWidth = '15rem',
  children,
}: AppShellProps) {
  const { t } = useT();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const hasNav = nav.length > 0;

  const brandMark = (
    <HStack gap="2.5" minW="0">
      {icon && (
        <Flex boxSize="7" align="center" justify="center" flexShrink={0} css={{ '& > *': { maxW: '100%', maxH: '100%' } }}>
          {icon}
        </Flex>
      )}
      <Text fontWeight="semibold" fontSize="md" truncate color="ink">
        {appName}
      </Text>
    </HStack>
  );

  return (
    <Flex direction="column" minH="100dvh" bg="page" color="ink">
      <Flex
        as="header"
        align="center"
        gap="2"
        h="14"
        px={{ base: '3', md: '4' }}
        bg="surface"
        borderBottomWidth="1px"
        borderColor="border"
        position="sticky"
        top="0"
        zIndex="sticky"
        flexShrink={0}
      >
        {hasNav && (
          <IconButton
            variant="ghost"
            size="sm"
            aria-label={t('nav.open')}
            display={{ base: 'inline-flex', md: 'none' }}
            onClick={() => setDrawerOpen(true)}
            data-testid="nav-open"
          >
            <MenuIcon />
          </IconButton>
        )}
        {homeHref ? (
          <Box asChild minW="0" textDecoration="none" rounded="md" focusRing="outside">
            <a href={homeHref}>{brandMark}</a>
          </Box>
        ) : (
          brandMark
        )}
        <HStack gap="1" ms="auto" flexShrink={0}>
          {headerRight}
          {showLanguageSwitch && <LanguageSwitch />}
          {showThemeSwitch && <ThemeSwitch />}
        </HStack>
      </Flex>
      <Flex flex="1" minH="0">
        {hasNav && (
          <Flex
            as="nav"
            aria-label={t('nav.label')}
            direction="column"
            display={{ base: 'none', md: 'flex' }}
            w={sidebarWidth}
            flexShrink={0}
            bg="surface"
            borderEndWidth="1px"
            borderColor="border"
            p="3"
            gap="3"
            position="sticky"
            top="14"
            h="calc(100dvh - var(--chakra-sizes-14))"
            overflowY="auto"
          >
            <NavList items={nav} activeId={activeId} onNavigate={onNavigate} />
            {sidebarFooter && <Box mt="auto">{sidebarFooter}</Box>}
          </Flex>
        )}
        <Box as="main" flex="1" minW="0" p={{ base: '4', md: '6' }}>
          {children}
        </Box>
      </Flex>
      {hasNav && (
        <Drawer.Root open={drawerOpen} onOpenChange={(e) => setDrawerOpen(e.open)} placement="start" size="xs">
          <Portal>
            <Drawer.Backdrop />
            <Drawer.Positioner>
              <Drawer.Content bg="surface">
                <Drawer.Header>
                  <Drawer.Title asChild>{brandMark}</Drawer.Title>
                </Drawer.Header>
                <Drawer.Body as="nav" aria-label={t('nav.label')}>
                  <NavList
                    items={nav}
                    activeId={activeId}
                    onNavigate={(item, e) => {
                      onNavigate?.(item, e);
                      setDrawerOpen(false);
                    }}
                  />
                  {sidebarFooter && <Box mt="4">{sidebarFooter}</Box>}
                </Drawer.Body>
                <Drawer.CloseTrigger asChild>
                  <CloseButton size="sm" aria-label={t('nav.close')} />
                </Drawer.CloseTrigger>
              </Drawer.Content>
            </Drawer.Positioner>
          </Portal>
        </Drawer.Root>
      )}
    </Flex>
  );
}
