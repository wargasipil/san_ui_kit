import { Button, HStack } from '@chakra-ui/react';
import { useColorMode } from '@wargasipil/san-ui-kit';
import { MonitorIcon, MoonIcon, SunIcon } from 'lucide-react';
import type { ReactNode } from 'react';

// Your own control: useColorMode gives the setting and the setter.
export default function ThemeSwitchCustom() {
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
      {choice('light', <SunIcon />, 'Light')}
      {choice('dark', <MoonIcon />, 'Dark')}
      {choice('system', <MonitorIcon />, 'System')}
      <Button size="sm" variant="ghost" onClick={toggleColorMode}>
        Toggle
      </Button>
    </HStack>
  );
}
