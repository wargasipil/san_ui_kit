import { createSystem, defaultConfig, defineConfig, HStack, mergeConfigs, Stack, Text } from '@chakra-ui/react';
import { config, SanProvider, slotRecipes, StatusBadge, useColorMode, useT } from '@wargasipil/san-ui-kit';
import type { DemoKey } from '../demoMessages';

// An app restyles a kit component by registering a recipe under the same key
// in its own system. mergeConfigs merges deeply, so this changes only the
// parts it names: StatusBadge (key `sanStatusBadge`) becomes a pill with a
// bigger dot. The component's code stays as it is.
const pills = defineConfig({
  theme: {
    slotRecipes: {
      sanStatusBadge: {
        slots: slotRecipes.sanStatusBadge.slots,
        base: {
          root: { rounded: 'full', px: '2.5', gap: '2' },
          indicator: { boxSize: '2.5' },
          dot: { boxSize: '2.5' },
        },
      },
    },
  },
});

const pillSystem = createSystem(defaultConfig, mergeConfigs(config, pills));

function Row({ label }: { label: string }) {
  return (
    <Stack gap="2">
      <Text fontSize="sm" color="ink.muted">
        {label}
      </Text>
      <HStack gap="2" wrap="wrap">
        <StatusBadge status="passed" />
        <StatusBadge status="running" />
        <StatusBadge status="failed" />
      </HStack>
    </Stack>
  );
}

export default function ThemingRecipe() {
  // In an app, pass the system to the one SanProvider at the root. This
  // example nests a provider only because the docs site already has its own
  // root; it follows the site's language and colour mode.
  const { lang, setLang, t } = useT<DemoKey>();
  const { setting, setColorMode } = useColorMode();
  return (
    <Stack gap="5">
      <Row label={t('demo.theming.kit')} />
      <SanProvider
        system={pillSystem}
        lang={lang}
        onLangChange={setLang}
        colorMode={setting}
        onColorModeChange={setColorMode}
        toaster={false}
        confirmHost={false}
      >
        <Row label={t('demo.theming.app')} />
      </SanProvider>
    </Stack>
  );
}
