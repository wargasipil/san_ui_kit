import { Box, Button, Flex, HStack, Icon, Link, Spinner, Stack, Text } from '@chakra-ui/react';
import { AppShell, EmptyState, icons, LanguageSwitch, type MenuTree, ThemeSwitch, useT } from '@wargasipil/san-ui-kit';
import { AppWindowIcon, BookOpenIcon, LayersIcon, LayoutTemplateIcon, PaletteIcon, PuzzleIcon } from 'lucide-react';
import { type ComponentType, lazy, Suspense, useEffect, useMemo, useState } from 'react';
import pkg from '../../package.json' with { type: 'json' };
import { exampleMenuOf } from './exampleMenu';
import type { SiteKey } from './messages';
import { mdxComponents } from './mdx';
import { anchorFromHash, type Group, groups, hrefOf, pageLoader, pages, redirectOf, slugFromHash } from './routes';

// The docs site: the kit's own AppShell with a page list on the left and
// the theme and language switches in the header. Routes are hash based
// (#/data-table), so the built site works from any static folder.

// Storybook is not hosted yet: by default the link opens a local
// `npm run storybook`. Set VITE_STORYBOOK_URL at build time to point elsewhere.
export const storybookUrl: string = import.meta.env.VITE_STORYBOOK_URL || 'http://127.0.0.1:6006';
export const repoUrl = 'https://github.com/wargasipil/san_ui_kit';

const groupIcon: Record<Group, ComponentType> = {
  start: BookOpenIcon,
  foundations: PaletteIcon,
  components: PuzzleIcon,
  patterns: LayersIcon,
  layouts: LayoutTemplateIcon,
  examples: AppWindowIcon,
};

type PageComponent = ComponentType<{ components?: Record<string, unknown> }>;
const lazyPages = new Map<string, PageComponent>();

function pageComponent(slug: string): PageComponent | undefined {
  const load = pageLoader(slug);
  if (!load) return undefined;
  let c = lazyPages.get(slug);
  if (!c) {
    c = lazy(load);
    lazyPages.set(slug, c);
  }
  return c;
}

// slugOfLocation reads the page from the address. An old or partial address
// (#/example-products, #/examples/apotek-sehat) is replaced by the page it
// now lives at, so the back button does not return to it.
function slugOfLocation(): string {
  const slug = slugFromHash(location.hash);
  const to = redirectOf(slug);
  if (!to) return slug;
  history.replaceState(history.state, '', `${location.pathname}${location.search}${hrefOf(to)}`);
  return to;
}

function useHashSlug(): string {
  const [slug, setSlug] = useState(slugOfLocation);
  useEffect(() => {
    const onHash = () => {
      setSlug(slugOfLocation());
      // A link to a section (#/guidelines#5-layout) scrolls to its heading.
      const anchor = anchorFromHash(location.hash);
      if (anchor) requestAnimationFrame(() => document.getElementById(anchor)?.scrollIntoView());
      else window.scrollTo(0, 0);
    };
    addEventListener('hashchange', onHash);
    return () => removeEventListener('hashchange', onHash);
  }, []);
  return slug;
}

function Logo() {
  return <img src="./favicon.svg" alt="" width={28} height={28} />;
}

function PrevNext({ index }: { index: number }) {
  const { t } = useT<SiteKey>();
  const prev = pages[index - 1];
  const next = pages[index + 1];
  return (
    <Flex mt="16" pt="6" borderTopWidth="1px" borderColor="border" gap="4" justify="space-between" wrap="wrap">
      {prev ? (
        <Button asChild variant="outline" size="sm">
          <a href={hrefOf(prev.slug)}>
            <icons.previous />
            {t('site.prev')}: {t(prev.title)}
          </a>
        </Button>
      ) : (
        <span />
      )}
      {next && (
        <Button asChild variant="outline" size="sm">
          <a href={hrefOf(next.slug)}>
            {t('site.next')}: {t(next.title)}
            <icons.next />
          </a>
        </Button>
      )}
    </Flex>
  );
}

function Loading() {
  const { t } = useT<SiteKey>();
  return (
    <HStack gap="3" color="ink.muted" py="10" role="status">
      <Spinner size="sm" color="brand.fg" />
      <Text>{t('site.loading')}</Text>
    </HStack>
  );
}

export function App() {
  const { t, lang } = useT<SiteKey>();
  const slug = useHashSlug();
  const index = pages.findIndex((p) => p.slug === slug);
  const Page = index >= 0 ? pageComponent(slug) : undefined;

  useEffect(() => {
    const page = pages[index];
    document.title = page ? `${t(page.title)} · San UI Kit` : `${t('site.notFound')} · San UI Kit`;
  }, [index, t]);

  // The docs' menu: one parent per group, its pages inside (one group open
  // at a time; the current page's group opens by itself). The examples
  // follow as one group per app, a parent per context (exampleMenu.tsx).
  const menu = useMemo<MenuTree>(
    () => [
      ...groups
        .filter((group) => group !== 'examples')
        .map((group) => {
          const GroupIcon = groupIcon[group];
          return {
            value: `group-${group}`,
            label: t(`group.${group}`),
            icon: <GroupIcon />,
            children: pages
              .filter((p) => p.group === group)
              .map((p) => ({ value: p.slug, label: t(p.title), href: hrefOf(p.slug) })),
          };
        }),
      ...exampleMenuOf(t),
    ],
    [t],
  );

  return (
    <AppShell.Root menu={menu} value={slug}>
      <AppShell.TopBar
        brand={
          <AppShell.Brand icon={<Logo />} href="#/">
            {t('site.name')}
          </AppShell.Brand>
        }
        actions={
          <>
            <Button asChild variant="ghost" size="sm">
              <a href={storybookUrl} target="_blank" rel="noreferrer" data-testid="storybook-link">
                {t('site.storybook')}
                <icons.openExternal />
              </a>
            </Button>
            <LanguageSwitch />
            <ThemeSwitch />
          </>
        }
      >
        {/* The docs have no account page, so phones get the switches in the top bar. */}
        <HStack gap="0" hideFrom="md" order={5} color="brand.fg">
          <ThemeSwitch size="md" />
          <LanguageSwitch size="md" />
        </HStack>
      </AppShell.TopBar>
      <AppShell.Sidebar>
        <Stack gap="1.5" fontSize="xs" color="ink.muted" px="3">
          <Link href={storybookUrl} target="_blank" rel="noreferrer" color="ink.muted">
            {t('site.storybook')}
            <Icon as={icons.openExternal} boxSize="3" />
          </Link>
          <Link href={repoUrl} target="_blank" rel="noreferrer" color="ink.muted">
            {t('site.github')}
            <Icon as={icons.openExternal} boxSize="3" />
          </Link>
          <Text>{t('site.version', { version: pkg.version })}</Text>
        </Stack>
      </AppShell.Sidebar>
      <AppShell.Main>
        <AppShell.Page width="64rem" pb="10">
          {lang !== 'en' && (
            <Box mb="6" px="4" py="2.5" rounded="md" bg="brand.subtle" color="ink" fontSize="sm">
              {t('site.englishOnly')}
            </Box>
          )}
          {Page ? (
            <Suspense fallback={<Loading />}>
              <Page key={slug} components={mdxComponents} />
              <PrevNext index={index} />
            </Suspense>
          ) : (
            <EmptyState.Root>
              <EmptyState.Indicator />
              <EmptyState.Title>{t('site.notFound')}</EmptyState.Title>
              <EmptyState.Description>{t('site.notFoundHint')}</EmptyState.Description>
              <EmptyState.Actions>
                <Button asChild colorPalette="brand" size="sm">
                  <a href="#/">{t('site.backHome')}</a>
                </Button>
              </EmptyState.Actions>
            </EmptyState.Root>
          )}
        </AppShell.Page>
      </AppShell.Main>
      <AppShell.BottomBar />
    </AppShell.Root>
  );
}
