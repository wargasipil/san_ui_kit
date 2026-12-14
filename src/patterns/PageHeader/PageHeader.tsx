import { createSlotRecipeContext, type HTMLChakraProps } from '@chakra-ui/react';
import { createContext, type Ref, useContext } from 'react';
import { icons } from '../../icons';
import { type Translations, useTexts } from '../../i18n/context';
import type { KitKey } from '../../i18n/translate';

// PageHeader is the top of a page, built from parts. The root is a plain div,
// not <header>: outside <main> a <header> is the page's banner landmark, which
// AppShell.TopBar already is.
//
//   <PageHeader.Root>
//     <PageHeader.Back href="/runs">All runs</PageHeader.Back>   "Back" unless given children
//     <PageHeader.Title>Nightly import</PageHeader.Title>        the page's h1
//     <PageHeader.Description>…</PageHeader.Description>
//     <PageHeader.Actions>…buttons…</PageHeader.Actions>
//   </PageHeader.Root>
//
// Every part is optional except the title. Its looks are the
// `sanPageHeader` slot recipe. The parts carry data-san-page-* marks, so a
// layout can hide them: inside AppShell on phones the page title sits in the
// top bar, so the Title (and on a child page the Back link) hides there, and
// a header left with nothing to show collapses.

export const pageHeaderTexts = { back: 'page.back' } as const satisfies Record<string, KitKey>;
export type PageHeaderTranslations = Translations<keyof typeof pageHeaderTexts>;

const { withProvider, withContext } = createSlotRecipeContext({ key: 'sanPageHeader' });
const TranslationsContext = createContext<PageHeaderTranslations | undefined>(undefined);

export interface PageHeaderRootProps extends HTMLChakraProps<'div'> {
  size?: 'sm' | 'md' | 'lg';
  // translations replaces the kit's default texts (the back link's label).
  translations?: PageHeaderTranslations;
  ref?: Ref<HTMLDivElement>;
}

const StyledRoot = withProvider<HTMLDivElement, HTMLChakraProps<'div'> & { size?: 'sm' | 'md' | 'lg' }>('div', 'root');

function PageHeaderRoot({ translations, ...rest }: PageHeaderRootProps) {
  return (
    <TranslationsContext.Provider value={translations}>
      <StyledRoot data-testid="page-header" data-san-page-header="" {...rest} />
    </TranslationsContext.Provider>
  );
}

export interface PageHeaderBackProps extends HTMLChakraProps<'a'> {
  ref?: Ref<HTMLAnchorElement>;
}

const StyledBack = withContext<HTMLAnchorElement, HTMLChakraProps<'a'>>('a', 'back');

function PageHeaderBack({ children, href = '#', ...rest }: PageHeaderBackProps) {
  const texts = useTexts(pageHeaderTexts, useContext(TranslationsContext));
  return (
    <StyledBack href={href} data-testid="page-back" data-san-page-back="" {...rest}>
      <icons.back aria-hidden />
      {children ?? texts.text('back')}
    </StyledBack>
  );
}

export interface PageHeaderTitleProps extends HTMLChakraProps<'h1'> {
  ref?: Ref<HTMLHeadingElement>;
}
export interface PageHeaderPartProps extends HTMLChakraProps<'div'> {
  ref?: Ref<HTMLDivElement>;
}

const StyledTitle = withContext<HTMLHeadingElement, PageHeaderTitleProps>('h1', 'title');
const PageHeaderDescription = withContext<HTMLDivElement, PageHeaderPartProps>('div', 'description');
const StyledActions = withContext<HTMLDivElement, PageHeaderPartProps>('div', 'actions');

function PageHeaderTitle(props: PageHeaderTitleProps) {
  return <StyledTitle data-san-page-title="" {...props} />;
}

function PageHeaderActions(props: PageHeaderPartProps) {
  return <StyledActions data-san-page-actions="" {...props} />;
}

export const PageHeader = {
  Root: PageHeaderRoot,
  Back: PageHeaderBack,
  Title: PageHeaderTitle,
  Description: PageHeaderDescription,
  Actions: PageHeaderActions,
};
