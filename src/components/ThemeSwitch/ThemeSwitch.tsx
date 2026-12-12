import { chakra, IconButton, type IconButtonProps, Menu, Portal } from '@chakra-ui/react';
import type { Ref } from 'react';
import { icons } from '../../icons';
import { type Translations, useTexts } from '../../i18n/context';
import type { KitKey } from '../../i18n/translate';
import { type ColorModeSetting, isColorModeSetting } from '../../theme/colorMode';
import { useColorMode } from '../../theme/colorModeContext';
import { useSlotStyles } from '../../theme/recipe';
import type { themeSwitchRecipe } from './ThemeSwitch.recipe';

// ThemeSwitch is a small icon menu for a header that picks the colour mode:
// light, dark or follow the system. By default it reads and sets
// SanProvider's colour mode; value and onValueChange make it controlled.
// Its looks are the `sanThemeSwitch` slot recipe.

export const themeSwitchTexts = {
  label: 'theme.label',
  light: 'theme.light',
  dark: 'theme.dark',
  system: 'theme.system',
} as const satisfies Record<string, KitKey>;
export type ThemeSwitchTranslations = Translations<keyof typeof themeSwitchTexts>;

const modeIcon = { light: icons.themeLight, dark: icons.themeDark, system: icons.themeSystem } as const;
const modes: ColorModeSetting[] = ['light', 'dark', 'system'];

export interface ThemeSwitchProps extends Omit<IconButtonProps, 'size' | 'children' | 'value'> {
  size?: 'sm' | 'md' | 'lg';
  // value and onValueChange make the switch controlled; without them it
  // follows SanProvider's colour mode.
  value?: ColorModeSetting;
  onValueChange?(details: { value: ColorModeSetting }): void;
  translations?: ThemeSwitchTranslations;
  ref?: Ref<HTMLButtonElement>;
}

export function ThemeSwitch({
  size = 'sm',
  value,
  onValueChange,
  translations,
  css,
  ...rest
}: ThemeSwitchProps) {
  const texts = useTexts(themeSwitchTexts, translations);
  const styles = useSlotStyles<typeof themeSwitchRecipe>('sanThemeSwitch');
  const colorMode = useColorMode();
  const setting = value ?? colorMode.setting;
  const choose = (next: ColorModeSetting) => {
    if (onValueChange) onValueChange({ value: next });
    if (value === undefined) colorMode.setColorMode(next);
  };
  const Icon = modeIcon[setting];
  return (
    <Menu.Root positioning={{ placement: 'bottom-end' }}>
      <Menu.Trigger asChild>
        <IconButton
          variant="ghost"
          size={size}
          aria-label={`${texts.text('label')}: ${texts.text(setting)}`}
          title={texts.text('label')}
          data-testid="theme-switch"
          css={[styles.trigger, css]}
          {...rest}
        >
          <Icon />
        </IconButton>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content css={styles.content}>
            <Menu.RadioItemGroup value={setting} onValueChange={(e) => isColorModeSetting(e.value) && choose(e.value)}>
              <Menu.ItemGroupLabel>{texts.text('label')}</Menu.ItemGroupLabel>
              {modes.map((m) => {
                const ItemIcon = modeIcon[m];
                return (
                  <Menu.RadioItem key={m} value={m}>
                    <chakra.span css={styles.itemIcon} asChild>
                      <ItemIcon />
                    </chakra.span>
                    {texts.text(m)}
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
