import { IconButton, Menu, Portal } from '@chakra-ui/react';
import { LanguagesIcon, MonitorIcon, MoonIcon, SunIcon } from 'lucide-react';
import { useT } from '../i18n/context';
import { isLang, langs } from '../i18n/translate';
import { type ColorModeSetting, isColorModeSetting, useColorMode } from '../theme/colorMode';

// ThemeSwitch and LanguageSwitch are small icon menus for a header.

const modeIcon = { light: SunIcon, dark: MoonIcon, system: MonitorIcon } as const;
const modes: ColorModeSetting[] = ['light', 'dark', 'system'];

export function ThemeSwitch({ size = 'sm' }: { size?: 'xs' | 'sm' | 'md' }) {
  const { t } = useT();
  const { setting, setColorMode } = useColorMode();
  const Icon = modeIcon[setting];
  return (
    <Menu.Root positioning={{ placement: 'bottom-end' }}>
      <Menu.Trigger asChild>
        <IconButton
          variant="ghost"
          size={size}
          aria-label={`${t('theme.label')}: ${t(`theme.${setting}`)}`}
          title={t('theme.label')}
          data-testid="theme-switch"
        >
          <Icon />
        </IconButton>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content minW="10rem">
            <Menu.RadioItemGroup
              value={setting}
              onValueChange={(e) => isColorModeSetting(e.value) && setColorMode(e.value)}
            >
              <Menu.ItemGroupLabel>{t('theme.label')}</Menu.ItemGroupLabel>
              {modes.map((m) => {
                const ItemIcon = modeIcon[m];
                return (
                  <Menu.RadioItem key={m} value={m}>
                    <ItemIcon size={14} />
                    {t(`theme.${m}`)}
                    <Menu.ItemIndicator />
                  </Menu.RadioItem>
                );
              })}
            </Menu.RadioItemGroup>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}

export function LanguageSwitch({ size = 'sm' }: { size?: 'xs' | 'sm' | 'md' }) {
  const { t, lang, setLang } = useT();
  return (
    <Menu.Root positioning={{ placement: 'bottom-end' }}>
      <Menu.Trigger asChild>
        <IconButton
          variant="ghost"
          size={size}
          // The visible code (EN) starts the name, so it matches what sighted users say.
          aria-label={`${lang.toUpperCase()}, ${t('lang.label')}: ${t(`lang.${lang}`)}`}
          title={t('lang.label')}
          data-testid="language-switch"
          px="2"
          w="auto"
          gap="1"
          fontSize="xs"
          fontWeight="semibold"
        >
          <LanguagesIcon />
          {lang.toUpperCase()}
        </IconButton>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content minW="12rem">
            <Menu.RadioItemGroup value={lang} onValueChange={(e) => isLang(e.value) && setLang(e.value)}>
              <Menu.ItemGroupLabel>{t('lang.label')}</Menu.ItemGroupLabel>
              {langs.map((l) => (
                <Menu.RadioItem key={l} value={l}>
                  {t(`lang.${l}`)}
                  <Menu.ItemIndicator />
                </Menu.RadioItem>
              ))}
            </Menu.RadioItemGroup>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}
