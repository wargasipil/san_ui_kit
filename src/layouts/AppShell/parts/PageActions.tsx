import { chakra } from '@chakra-ui/react';
import { type AppShellAction, useShell, useStyles } from '../context';
import { phoneActionPlace, type PhonePlaceOption } from '../phone';
import { MainAction } from './MainAction';
import { MoreMenu } from './MoreMenu';
import { OtherAction } from './OtherAction';
import { AppShellPhoneActions } from './PhoneActions';

export interface AppShellPageActionsProps {
  // main is the page's main action: a solid button from `md` on (give it an
  // icon; its label names it). Where it goes on phones: see `phone`.
  main?: AppShellAction;
  // others are fast actions: outline buttons before the main action from md
  // on; on phones the first sits in a child page's action bar, the rest go
  // into the top bar's "...".
  others?: readonly AppShellAction[];
  // more are the page's other actions, in a "..." menu.
  more?: readonly AppShellAction[];
  // phone places the actions on phones (below md):
  //   'auto' (default) a child page (Page `back`) gets the bottom action bar,
  //          a top-level page a round + button (FAB) for a solid main action
  //          and an icon in the top bar for a quiet one
  //   'fab'  the main action as the round button above the bottom bar
  //   'top'  the main action as an icon button in the top bar
  //   'bar'  the bottom action bar: the first of `others` on the left, the
  //          main action on the right
  // Whatever gets no button of its own goes into the top bar's "...".
  phone?: PhonePlaceOption;
  // phoneOnly shows the actions only on phones, for a page whose own header
  // shows them from md on (StatementHeader).
  phoneOnly?: boolean;
}

// PageActions shows the page's main action, its fast actions and its "..."
// menu. From `md` on they render where PageActions is placed (usually in
// PageHeader.Actions); on phones they move to the top bar, the FAB or the
// action bar (phone.ts holds the rules).
export function AppShellPageActions({ main, others, more, phone = 'auto', phoneOnly = false }: AppShellPageActionsProps) {
  const styles = useStyles();
  const shell = useShell();
  const place = phoneActionPlace({ child: shell.page.child, quiet: main?.quiet, hasMain: !!main, phone });
  return (
    <>
      {!phoneOnly && (
        <chakra.div css={styles.pageActions} data-hide-below-md="" data-testid="page-actions">
          {(more?.length ?? 0) > 0 && <MoreMenu more={more ?? []} size="sm" testId="page-more" />}
          {others?.map((a) => <OtherAction key={a.value} action={a} />)}
          {main && <MainAction action={main} phone={false} />}
        </chakra.div>
      )}
      <AppShellPhoneActions main={main} others={others} more={more} place={place} />
    </>
  );
}
