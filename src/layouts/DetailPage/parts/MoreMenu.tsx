import { IconButton, Menu, Portal } from '@chakra-ui/react';
import { icons } from '../../../icons';
import type { DetailAction } from '../context';

interface DetailMoreMenuProps {
  actions: readonly DetailAction[];
  label: string;
  testId: string;
}

// DetailMoreMenu is the header's "..." menu: an outline icon button next to
// the main action, its entries in red when destructive (archive, delete).
export function DetailMoreMenu({ actions, label, testId }: DetailMoreMenuProps) {
  return (
    <Menu.Root positioning={{ placement: 'bottom-end' }}>
      <Menu.Trigger asChild>
        <IconButton variant="outline" size="sm" colorPalette="brand" aria-label={label} data-testid={testId}>
          <icons.more />
        </IconButton>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content minW="44">
            {actions.map((a) => (
              <Menu.Item
                key={a.value}
                value={a.value}
                asChild={!!a.href}
                disabled={a.disabled}
                color={a.destructive ? 'red.fg' : undefined}
                onSelect={() => a.onSelect?.()}
                data-testid={`${testId}-${a.value}`}
              >
                {a.href ? (
                  <a href={a.href}>
                    {a.icon}
                    {a.label}
                  </a>
                ) : (
                  <>
                    {a.icon}
                    {a.label}
                  </>
                )}
              </Menu.Item>
            ))}
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}
