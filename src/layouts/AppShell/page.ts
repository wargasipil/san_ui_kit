import { useEffect, useLayoutEffect } from 'react';
import { defaultPage, useShell } from './context';

// Page widths: lists and tables use the full width, detail pages and forms
// are centred at a readable width.
export const pageWidths = { full: 'none', detail: '960px', form: '720px' } as const;
export type PageWidth = keyof typeof pageWidths;

export interface AppShellBack {
  // href is where the back arrow goes; without href and onClick it goes back
  // in the browser's history.
  href?: string;
  onClick?(): void;
}

// maxWidthOf turns a Page width into a CSS max-width.
export function maxWidthOf(width: PageWidth | (string & {})): string {
  return width in pageWidths ? pageWidths[width as PageWidth] : width;
}

// useIsoLayoutEffect: useLayoutEffect warns during server rendering.
export const useIsoLayoutEffect = typeof document === 'undefined' ? useEffect : useLayoutEffect;

export interface PageStateInput {
  back: string | AppShellBack | true | undefined;
  bottomBar: boolean;
  account: boolean;
  title: string | false | undefined;
}

// usePageState tells the bars about the current page: a child page (back
// arrow, no navigation bar), the bottom bar's visibility, whether it is the
// Account page and its title in the phone's top bar.
export function usePageState({ back, bottomBar, account, title }: PageStateInput) {
  const { setPage, backAction } = useShell();
  const child = back !== undefined;
  const backHref = typeof back === 'string' ? back : typeof back === 'object' ? back.href : undefined;
  backAction.current = typeof back === 'object' ? back.onClick : undefined;
  useIsoLayoutEffect(() => {
    setPage({ child, backHref, bottomBar, account, title });
  }, [setPage, child, backHref, bottomBar, account, title]);
  useIsoLayoutEffect(
    () => () => {
      setPage(defaultPage);
      backAction.current = undefined;
    },
    [setPage, backAction],
  );
}
