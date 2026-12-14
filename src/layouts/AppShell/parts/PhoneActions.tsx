import { createPortal } from 'react-dom';
import { useShell } from '../context';
import { useIsoLayoutEffect } from '../page';
import { hasActionBar, type PhoneActionsInput, phoneActionSplit } from '../phone';
import { BarButton } from './BarButton';
import { Fab } from './Fab';
import { MainAction } from './MainAction';
import { MoreMenu } from './MoreMenu';

// AppShellPhoneActions draws a page's actions on phones, in the places
// phone.ts picks: the top bar (an icon button and the "..." menu), the round
// button (FAB) or the bottom action bar, each a slot the shell owns. It is
// shared by AppShell.PageActions and DetailPage.Header.
export function AppShellPhoneActions(input: PhoneActionsInput) {
  const shell = useShell();
  const split = phoneActionSplit(input);
  const bar = hasActionBar(split);
  const { claimActionBar } = shell;
  useIsoLayoutEffect(() => (bar ? claimActionBar() : undefined), [bar, claimActionBar]);
  return (
    <>
      {shell.pageActionsEl &&
        createPortal(
          <>
            {split.top && <MainAction action={split.top} phone />}
            {split.menu.length > 0 && <MoreMenu more={split.menu} size="md" testId="top-more" />}
          </>,
          shell.pageActionsEl,
        )}
      {split.fab && shell.fabEl && createPortal(<Fab action={split.fab} />, shell.fabEl)}
      {bar &&
        shell.actionBarEl &&
        createPortal(
          <>
            {split.barOther && <BarButton action={split.barOther} main={false} />}
            {split.barMain && <BarButton action={split.barMain} main />}
          </>,
          shell.actionBarEl,
        )}
    </>
  );
}
