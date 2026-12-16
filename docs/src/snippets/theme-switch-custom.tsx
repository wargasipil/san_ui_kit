import { Button, HStack } from '@chakra-ui/react';
import { icons, useColorMode, useT } from '@wargasipil/san-ui-kit';
import type { DemoKey } from '../demoMessages';
import type { ReactNode } from 'react';

// Your own control: useColorMode gives the setting and the setter.
export default function ThemeSwitchCustom() {
  const { t } = useT<DemoKey>();
  const { setting, setColorMode, toggleColorMode } = useColorMode();
  const choice = (value: 'light' | 'dark' | 'system', icon: ReactNode, label: string) => (
    <Button
      size="sm"
      variant={setting === value ? 'solid' : 'outline'}
      colorPalette={setting === value ? 'brand' : 'gray'}
      aria-pressed={setting === value}
      onClick={() => setColorMode(value)}
    >
      {icon}
      {label}
    </Button>
  );
  return (
    <HStack gap="2" wrap="wrap">
      {choice('light', <icons.themeLight />, t('theme.light'))}
      {choice('dark', <icons.themeDark />, t('theme.dark'))}
      {choice('system', <icons.themeSystem />, t('theme.system'))}
      <Button size="sm" variant="ghost" onClick={toggleColorMode}>
        {t('demo.theme.toggle')}
      </Button>
    </HStack>
  );
}
