import { chakra, type HTMLChakraProps } from '@chakra-ui/react';
import type { ReactNode, Ref } from 'react';
import { useShell, useStyles } from '../context';

export interface AppShellBrandProps extends HTMLChakraProps<'a'> {
  // icon is the app's own icon or logo (the kit has none of its own).
  icon?: ReactNode;
  // href makes the brand a link (usually the app's home).
  href?: string;
  ref?: Ref<HTMLAnchorElement>;
}

// Brand is the app's icon and name, shown from md on. Phones show the page
// title in its place (TopTitle) and, on a child page, the back arrow.
export function AppShellBrand({ icon, href, children, css, ...rest }: AppShellBrandProps) {
  const styles = useStyles();
  const shell = useShell();
  const content = (
    <>
      {icon && <chakra.span css={styles.brandIcon}>{icon}</chakra.span>}
      <chakra.span css={styles.brandName}>{children}</chakra.span>
    </>
  );
  const child = shell.page.child ? '' : undefined;
  if (href) {
    return (
      <chakra.a href={href} css={[styles.brand, css]} data-child={child} data-testid="brand" {...rest}>
        {content}
      </chakra.a>
    );
  }
  return (
    <chakra.div css={[styles.brand, css]} data-child={child} data-testid="brand" {...(rest as HTMLChakraProps<'div'>)}>
      {content}
    </chakra.div>
  );
}
