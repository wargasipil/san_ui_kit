import { chakra } from '@chakra-ui/react';
import type { MouseEvent } from 'react';
import { icons } from '../../../icons';
import { useAccountStyles } from '../styles';
import type { AccountLink } from '../types';

// LinkRow is an app-provided row of the Account page: brand icon, label, an
// optional value and a chevron. A link with href, else a button.
export function LinkRow({ link }: { link: AccountLink }) {
  const styles = useAccountStyles();
  const props = {
    css: styles.row,
    'data-testid': `account-row-${link.value}`,
    onClick: (event: MouseEvent<HTMLElement>) => link.onSelect?.({ event }),
  };
  const content = (
    <>
      {link.icon && (
        <chakra.span css={styles.rowIcon} aria-hidden>
          {link.icon}
        </chakra.span>
      )}
      <chakra.span css={styles.rowLabel}>{link.label}</chakra.span>
      {link.detail != null && <chakra.span css={styles.rowValue}>{link.detail}</chakra.span>}
      <chakra.span css={styles.chevron} aria-hidden>
        <icons.next />
      </chakra.span>
    </>
  );
  return link.href ? (
    <chakra.a href={link.href} {...props}>
      {content}
    </chakra.a>
  ) : (
    <chakra.button type="button" {...props}>
      {content}
    </chakra.button>
  );
}
