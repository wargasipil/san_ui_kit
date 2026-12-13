import { chakra } from '@chakra-ui/react';
import { createPortal } from 'react-dom';
import { type AppShellAction, useShell, useStyles } from '../context';
import { MainAction } from './MainAction';
import { MoreMenu } from './MoreMenu';

export interface AppShellPageActionsProps {
  // main is the page's main action: a button from `md` on, an icon button in
  // the phone's top bar (give it an icon; its label names it).
  main?: AppShellAction;
  // more are the page's other actions, in a "..." menu.
  more?: readonly AppShellAction[];
  // phoneOnly shows the actions only in the phone's top bar, for a page
  // whose own header shows them from md on (StatementHeader).
  phoneOnly?: boolean;
}

// PageActions shows the page's main action and its "..." menu. From `md` on
// they render where PageActions is placed (usually in PageHeader.Actions);
// on phones they move into the top bar.
export function AppShellPageActions({ main, more, phoneOnly = false }: AppShellPageActionsProps) {
  const styles = useStyles();
  const shell = useShell();
  const hasMore = (more?.length ?? 0) > 0;
  return (
    <>
      {!phoneOnly && (
        <chakra.div css={styles.pageActions} data-hide-below-md="" data-testid="page-actions">
          {hasMore && <MoreMenu more={more ?? []} size="sm" testId="page-more" />}
          {main && <MainAction action={main} phone={false} />}
        </chakra.div>
      )}
      {shell.pageActionsEl &&
        createPortal(
          <>
            {main && <MainAction action={main} phone />}
            {hasMore && <MoreMenu more={more ?? []} size="md" testId="top-more" />}
          </>,
          shell.pageActionsEl,
        )}
    </>
  );
}
