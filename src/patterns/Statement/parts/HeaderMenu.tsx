import { IconButton, Menu, Portal } from '@chakra-ui/react';
import type { ReactNode } from 'react';

export interface HeaderMenuItem {
  value: string;
  label: string;
  icon: ReactNode;
  onSelect(): void;
  // apart puts the item under a divider (closing and reopening the period).
  apart?: boolean;
}

interface HeaderMenuProps {
  items: readonly HeaderMenuItem[];
  label: string;
  icon: ReactNode;
}

// HeaderMenu is the header's "..." menu: Excel, then under a divider the
// period's closing or reopening.
export function HeaderMenu({ items, label, icon }: HeaderMenuProps) {
  return (
    <Menu.Root positioning={{ placement: 'bottom-end' }}>
      <Menu.Trigger asChild>
        <IconButton variant="outline" size="sm" colorPalette="brand" aria-label={label} data-testid="statement-more">
          {icon}
        </IconButton>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content minW="48">
            {items.map((item, i) => [
              item.apart && i > 0 ? <Menu.Separator key={`${item.value}-separator`} /> : null,
              <Menu.Item
                key={item.value}
                value={item.value}
                onSelect={item.onSelect}
                data-testid={`statement-more-${item.value}`}
              >
                {item.icon}
                {item.label}
              </Menu.Item>,
            ])}
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}
