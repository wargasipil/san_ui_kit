import { useContext } from 'react';
import { ShellContext } from '../../AppShell/context';
import { phoneActionPlace } from '../../AppShell/phone';
import { AppShellPhoneActions } from '../../AppShell/parts/PhoneActions';
import type { DetailActions } from '../context';

// PhoneActions puts the header's actions into the phone's bars when the page
// sits in AppShell (rule 9): the main action solid on the right of the
// bottom action bar, the first of the others outline on its left, the rest
// in the top bar's "..." menu. A quiet main action stays an icon in the top
// bar. Outside AppShell it draws nothing (the header shows its actions
// itself).
export function PhoneActions({ actions }: { actions: DetailActions }) {
  const shell = useContext(ShellContext);
  if (!shell) return null;
  const place = phoneActionPlace({ child: true, quiet: actions.main?.quiet, hasMain: !!actions.main });
  return <AppShellPhoneActions main={actions.main} others={actions.others} more={actions.more} place={place} />;
}
