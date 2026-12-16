import { Box, Button, ButtonGroup, Flex, Link, Tabs, Text } from '@chakra-ui/react';
import { icons, useColorMode, useT } from '@wargasipil/san-ui-kit';
import { MonitorIcon, SmartphoneIcon } from 'lucide-react';
import { useState } from 'react';
import { templateFiles } from './appTemplates';
import { Code } from './Code';
import { type ExampleFrameKind, Framed } from './Example';
import type { SiteKey } from './messages';
import { frameHref } from './routes';

// AppExample shows one app page of docs/src/examples (named
// <app>/<context>/<page>): live in an iframe at a
// desktop (1280 px) or phone (390 px) width, so the layout's real breakpoints
// apply, and below it every file of the page, each copyable, as the template
// an app starts from. The frame follows the site's colour mode and language.
export function AppExample({ name, height }: { name: string; height?: number }) {
  const { t, lang } = useT<SiteKey>();
  const { mode } = useColorMode();
  const [view, setView] = useState<ExampleFrameKind>('desktop');
  const files = templateFiles(name);
  if (files.length === 0) {
    return (
      <Box p="4" rounded="md" bg="red.subtle" color="red.fg" my="6">
        Missing app example: {name}
      </Box>
    );
  }
  const views: { value: ExampleFrameKind; label: SiteKey; Icon: typeof MonitorIcon }[] = [
    { value: 'desktop', label: 'example.viewDesktop', Icon: MonitorIcon },
    { value: 'phone', label: 'example.viewPhone', Icon: SmartphoneIcon },
  ];

  return (
    <Box my="6" data-testid={`app-example-${name}`}>
      <Flex gap="3" align="center" justify="space-between" wrap="wrap" mb="3">
        <ButtonGroup size="sm" variant="outline" attached role="group" aria-label={t('example.view')}>
          {views.map(({ value, label, Icon }) => (
            <Button
              key={value}
              aria-pressed={view === value}
              colorPalette={view === value ? 'brand' : 'gray'}
              variant={view === value ? 'subtle' : 'outline'}
              onClick={() => setView(value)}
              data-testid={`view-${value}`}
            >
              <Icon />
              {t(label)}
            </Button>
          ))}
        </ButtonGroup>
        <Link href={frameHref(name, mode, lang)} target="_blank" rel="noreferrer" color="brand.fg" fontSize="sm">
          {t('example.openAlone')}
          <icons.openExternal />
        </Link>
      </Flex>
      <Box
        borderWidth="1px"
        borderColor="border"
        rounded="lg"
        overflow="hidden"
        role="region"
        aria-label={`${t('example.preview')}: ${name}`}
      >
        <Framed key={view} name={name} frame={view} frameHeight={height ?? (view === 'phone' ? 780 : 820)} />
      </Box>

      <Text mt="8" mb="2" fontWeight="semibold" color="ink">
        {t('example.files', { n: files.length })}
      </Text>
      <Tabs.Root defaultValue={files[0].path} variant="line" colorPalette="brand" lazyMount>
        <Tabs.List overflowX="auto" flexWrap="nowrap">
          {files.map((f) => (
            <Tabs.Trigger key={f.path} value={f.path} whiteSpace="nowrap" fontFamily="mono" fontSize="xs">
              {f.path.split('/').pop()}
              {!f.path.startsWith(`${name}/`) && (
                <Text as="span" color="ink.muted" fontFamily="body">
                  {t('example.sharedFile')}
                </Text>
              )}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        {files.map((f) => (
          <Tabs.Content key={f.path} value={f.path} pt="3">
            <Code
              code={f.source}
              lang={f.path.endsWith('.tsx') ? 'tsx' : 'ts'}
              title={f.path}
              maxH="36rem"
            />
          </Tabs.Content>
        ))}
      </Tabs.Root>
    </Box>
  );
}
