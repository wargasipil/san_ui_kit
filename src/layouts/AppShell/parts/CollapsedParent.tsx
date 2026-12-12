import { chakra, Menu, Portal } from '@chakra-ui/react';
import type { MouseEvent } from 'react';
import { useShell, useStyles } from '../context';
import type { MenuItem } from '../menu';
import { ItemContent } from './ItemContent';

// CollapsedParent is a parent in the collapsed sidebar: its pages open in a
// menu beside it.
export function CollapsedParent({ item, testIdPrefix }: { item: MenuItem; testIdPrefix: string }) {
  const styles = useStyles();
  const shell = useShell();
  const hasCurrent = shell.current?.parent?.value === item.value;
  return (
    <Menu.Root positioning={{ placement: 'right-start' }}>
      <Menu.Trigger asChild>
        <chakra.button
          type="button"
          css={styles.navItem}
          data-has-current={hasCurrent ? '' : undefined}
          data-testid={`${testIdPrefix}-${item.value}`}
          aria-label={item.label}
        >
          <ItemContent item={item} />
        </chakra.button>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content minW="44">
            <Menu.ItemGroup>
              <Menu.ItemGroupLabel>{item.label}</Menu.ItemGroupLabel>
              {(item.children ?? []).map((child) => {
                const current = shell.value === child.value;
                return (
                  <Menu.Item
                    key={child.value}
                    value={child.value}
                    asChild={!!child.href}
                    aria-current={current ? 'page' : undefined}
                    fontWeight={current ? 'semibold' : undefined}
                    color={current ? 'brand.fg' : undefined}
                    data-testid={`${testIdPrefix}-${child.value}`}
                    onClick={(e: MouseEvent<HTMLElement>) => shell.select(child, e)}
                  >
                    {child.href ? (
                      <a href={child.href}>
                        {child.icon}
                        {child.label}
                      </a>
                    ) : (
                      <>
                        {child.icon}
                        {child.label}
                      </>
                    )}
                  </Menu.Item>
                );
              })}
            </Menu.ItemGroup>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}
