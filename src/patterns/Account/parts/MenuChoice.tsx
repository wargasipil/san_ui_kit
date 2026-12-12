import { chakra, Menu, Portal } from '@chakra-ui/react';
import type { ReactNode } from 'react';
import { icons } from '../../../icons';
import { useAccountStyles } from '../styles';

interface MenuChoiceProps {
  value: string;
  icon: ReactNode;
  label: string;
  // valueText is the current choice, shown on the right ("Light", "ID").
  valueText: string;
  current: string;
  options: readonly { value: string; label: string }[];
  onChange(value: string): void;
}

// MenuChoice is a row of the account menu that opens a submenu of choices
// (Theme, Language), showing the current one on the right.
export function MenuChoice({ value, icon, label, valueText, current, options, onChange }: MenuChoiceProps) {
  const styles = useAccountStyles();
  return (
    <Menu.Root positioning={{ placement: 'left-start', gutter: 4 }}>
      <Menu.TriggerItem data-testid={`account-menu-${value}`}>
        <chakra.span css={styles.menuIcon} aria-hidden>
          {icon}
        </chakra.span>
        {label}
        <chakra.span css={styles.menuValue}>{valueText}</chakra.span>
        <chakra.span css={styles.chevron} aria-hidden>
          <icons.next />
        </chakra.span>
      </Menu.TriggerItem>
      <Portal>
        <Menu.Positioner>
          <Menu.Content minW="40">
            <Menu.RadioItemGroup value={current} onValueChange={(e) => onChange(e.value)}>
              {options.map((o) => (
                <Menu.RadioItem key={o.value} value={o.value} data-testid={`account-menu-${value}-${o.value}`}>
                  {o.label}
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
