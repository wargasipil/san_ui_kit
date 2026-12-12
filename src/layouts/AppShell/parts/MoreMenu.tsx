import { IconButton, Menu, Portal } from '@chakra-ui/react';
import { icons } from '../../../icons';
import { type AppShellAction, useShell, useStyles } from '../context';

interface MoreMenuProps {
  more: readonly AppShellAction[];
  // size: 'sm' beside the page title (from md on), 'md' in the phone's top bar.
  size: 'sm' | 'md';
  testId: string;
}

// MoreMenu is a page's "..." menu of its other actions.
export function MoreMenu({ more, size, testId }: MoreMenuProps) {
  const styles = useStyles();
  const { texts } = useShell();
  return (
    <Menu.Root positioning={{ placement: 'bottom-end' }}>
      <Menu.Trigger asChild>
        <IconButton
          variant={size === 'sm' ? 'outline' : 'ghost'}
          size={size}
          css={size === 'md' ? styles.iconButton : undefined}
          aria-label={texts.text('more')}
          data-testid={testId}
        >
          <icons.more />
        </IconButton>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content minW="44">
            {more.map((a) => (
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
