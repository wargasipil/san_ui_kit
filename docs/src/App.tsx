import { Box, Button, Flex, HStack, Icon, Link, Spinner, Stack, Text } from '@chakra-ui/react';
import { AppShell, EmptyState, type NavItem, useT } from '@wargasipil/san-ui-kit';
import { ArrowLeftIcon, ArrowRightIcon, BookOpenIcon, ExternalLinkIcon, LayersIcon, PaletteIcon } from 'lucide-react';
import { type ComponentType, lazy, Suspense, useEffect, useMemo, useState } from 'react';
import pkg from '../../package.json' with { type: 'json' };
import type { SiteKey } from './messages';
import { mdxComponents } from './mdx';
import { type Group, hrefOf, pageLoader, pages, slugFromHash } from './routes';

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
  components: LayersIcon,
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

function useHashSlug(): string {
  const [slug, setSlug] = useState(() => slugFromHash(location.hash));
  useEffect(() => {
    const onHash = () => {
      setSlug(slugFromHash(location.hash));
      window.scrollTo(0, 0);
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
            <ArrowLeftIcon />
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
            <ArrowRightIcon />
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

  const nav = useMemo<NavItem[]>(
    () =>
      pages.map((p, i) => {
        const GroupIcon = groupIcon[p.group];
        const firstOfGroup = i === 0 || pages[i - 1].group !== p.group;
        return {
          id: p.slug,
          href: hrefOf(p.slug),
          label: t(p.title),
          // The first page of each group carries the group's icon, so the groups read apart.
          icon: firstOfGroup ? <GroupIcon /> : <Box as="span" w="4" flexShrink={0} />,
        };
      }),
    [t],
  );

  return (
    <AppShell
      appName={t('site.name')}
      icon={<Logo />}
      homeHref="#/"
      nav={nav}
      activeId={slug}
      headerRight={
        <Button asChild variant="ghost" size="sm" display={{ base: 'none', sm: 'inline-flex' }}>
          <a href={storybookUrl} target="_blank" rel="noreferrer" data-testid="storybook-link">
            {t('site.storybook')}
            <ExternalLinkIcon />
          </a>
        </Button>
      }
      sidebarFooter={
        <Stack gap="1.5" fontSize="xs" color="ink.muted" px="3">
          <Link href={storybookUrl} target="_blank" rel="noreferrer" color="ink.muted">
            {t('site.storybook')}
            <Icon as={ExternalLinkIcon} boxSize="3" />
          </Link>
          <Link href={repoUrl} target="_blank" rel="noreferrer" color="ink.muted">
            {t('site.github')}
            <Icon as={ExternalLinkIcon} boxSize="3" />
          </Link>
          <Text>{t('site.version', { version: pkg.version })}</Text>
        </Stack>
      }
    >
      <Box maxW="5xl" mx="auto" pb="10">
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
          <EmptyState
            title={t('site.notFound')}
            description={t('site.notFoundHint')}
            action={
              <Button asChild colorPalette="brand" size="sm">
                <a href="#/">{t('site.backHome')}</a>
              </Button>
            }
          />
        )}
      </Box>
    </AppShell>
  );
}
