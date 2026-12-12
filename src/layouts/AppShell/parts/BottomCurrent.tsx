import { chakra } from '@chakra-ui/react';
import { useShell, useStyles } from '../context';

// BottomCurrent is the bottom bar's left item: the current page's icon and
// label. On that page a tap scrolls to the top; on a child page (or the
// Account page) it goes back to the page.
export function BottomCurrent() {
  const styles = useStyles();
  const shell = useShell();
  const { texts, current } = shell;
  const item = current?.item;
  if (!item) return <span />;
  const onPage = !shell.page.child && !shell.page.account;
  const scroll = onPage || !item.href;
  return (
    <chakra.a
      href={onPage ? undefined : item.href}
      role={scroll ? 'button' : undefined}
      tabIndex={0}
      css={styles.bottomItem}
      data-current={onPage ? '' : undefined}
      aria-current={onPage ? 'page' : undefined}
      title={onPage ? texts.text('top') : undefined}
      data-testid="bottom-current"
      onClick={(e) => {
        if (scroll) {
          e.preventDefault();
          globalThis.scrollTo?.({ top: 0, behavior: 'smooth' });
        }
        if (!onPage) shell.select(item, e);
      }}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && scroll) {
          e.preventDefault();
          e.currentTarget.click();
        }
      }}
    >
      {item.icon ?? current?.parent?.icon}
      <chakra.span css={styles.bottomLabel}>{item.label}</chakra.span>
    </chakra.a>
  );
}
