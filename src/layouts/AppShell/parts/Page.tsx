import { chakra, type HTMLChakraProps } from '@chakra-ui/react';
import type { Ref } from 'react';
import { useShell, useStyles } from '../context';
import { type AppShellBack, maxWidthOf, type PageWidth, usePageState } from '../page';
import { pageTitleText } from '../phone';

export interface AppShellPageProps extends Omit<HTMLChakraProps<'div'>, 'title'> {
  // width: 'full' (lists, tables; default), 'detail' (about 960 px), 'form'
  // (about 720 px), or any CSS length.
  width?: PageWidth | (string & {});
  // back marks a child page (a run's detail under Runs): phones show a back
  // arrow in the top bar and no navigation bar. A string is the href.
  back?: string | AppShellBack | true;
  // bottomBar={false} hides the phone's bottom bar, for form pages that show
  // their own Save/Cancel bar. A child page never shows it.
  bottomBar?: boolean;
  // account marks the Account page: the bottom bar's account item is current.
  account?: boolean;
  // title is the page's title in the phone's top bar; by default the current
  // menu item's label (none on the Account page). While the top bar shows a
  // title, the page's PageHeader.Title hides on phones. false: no title in
  // the top bar, the page keeps its own heading there.
  title?: string | false;
  ref?: Ref<HTMLDivElement>;
}

// Page is one page inside Main: it sets the content width and tells the bars
// whether this is a child page, whether the bottom bar shows and its title.
export function AppShellPage({
  width = 'full',
  back,
  bottomBar = true,
  account = false,
  title,
  css,
  ...rest
}: AppShellPageProps) {
  const styles = useStyles();
  const shell = useShell();
  usePageState({ back, bottomBar, account, title });
  const titled = !!pageTitleText({ title, account, label: shell.current?.item.label });
  return (
    <chakra.div
      css={[styles.page, css]}
      maxW={maxWidthOf(width)}
      data-width={width}
      data-title-bar={titled ? '' : undefined}
      data-child={back !== undefined ? '' : undefined}
      data-testid="page"
      {...rest}
    />
  );
}
