import { useContext } from 'react';
import { createPortal } from 'react-dom';
import { ShellContext } from '../../AppShell/context';
import { MainAction } from '../../AppShell/parts/MainAction';
import { MoreMenu } from '../../AppShell/parts/MoreMenu';
import type { DetailActions } from '../context';

// PhoneActions puts the header's actions into the phone's top bar when the
// page sits in AppShell (rule 9): the main action as the bar's solid icon
// button, and one "..." menu holding the other actions, then the rest.
// Outside AppShell it draws nothing (the header shows its actions itself).
export function PhoneActions({ actions }: { actions: DetailActions }) {
  const shell = useContext(ShellContext);
  if (!shell?.pageActionsEl) return null;
  const more = [...(actions.others ?? []), ...(actions.more ?? [])];
  return createPortal(
    <>
      {actions.main && <MainAction action={actions.main} phone />}
      {more.length > 0 && <MoreMenu more={more} size="md" testId="top-more" />}
    </>,
    shell.pageActionsEl,
  );
}
