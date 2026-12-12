import { chakra } from '@chakra-ui/react';
import type { ReactNode } from 'react';
import { useStyles } from '../context';
import type { MenuItem } from '../menu';

// ItemContent is a menu item's icon, label and badge.
export function ItemContent({ item, children }: { item: MenuItem; children?: ReactNode }) {
  const styles = useStyles();
  return (
    <>
      {item.icon}
      <chakra.span css={styles.navLabel}>{children ?? item.label}</chakra.span>
      {item.badge}
    </>
  );
}
