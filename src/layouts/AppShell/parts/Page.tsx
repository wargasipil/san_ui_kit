import { chakra, type HTMLChakraProps } from '@chakra-ui/react';
import type { Ref } from 'react';
import { useStyles } from '../context';
import { type AppShellBack, maxWidthOf, type PageWidth, usePageState } from '../page';

export interface AppShellPageProps extends HTMLChakraProps<'div'> {
  // width: 'full' (lists, tables; default), 'detail' (about 960 px), 'form'
  // (about 720 px), or any CSS length.
  width?: PageWidth | (string & {});
  // back marks a child page (a run's detail under Runs): phones show a back
  // arrow in the top bar instead of the app icon. A string is the href.
  back?: string | AppShellBack | true;
  // bottomBar={false} hides the phone's bottom bar, for form pages that show
  // their own Save/Cancel bar.
  bottomBar?: boolean;
  // account marks the Account page: the bottom bar's account item is current.
  account?: boolean;
  ref?: Ref<HTMLDivElement>;
}

// Page is one page inside Main: it sets the content width and tells the bars
// whether this is a child page and whether the bottom bar shows.
export function AppShellPage({ width = 'full', back, bottomBar = true, account = false, css, ...rest }: AppShellPageProps) {
  const styles = useStyles();
  usePageState(back, bottomBar, account);
  return <chakra.div css={[styles.page, css]} maxW={maxWidthOf(width)} data-width={width} data-testid="page" {...rest} />;
}
