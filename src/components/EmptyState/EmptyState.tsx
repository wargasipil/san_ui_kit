import { createSlotRecipeContext, type HTMLChakraProps } from '@chakra-ui/react';
import { createContext, type Ref, useContext } from 'react';
import { icons } from '../../icons';
import { type Translations, useTexts } from '../../i18n/context';
import type { KitKey } from '../../i18n/translate';

// EmptyState fills a list or page that has nothing to show yet. It is built
// from parts, like Chakra's own components:
//
//   <EmptyState.Root size="md">
//     <EmptyState.Indicator />            an inbox icon unless given children
//     <EmptyState.Title />                "Nothing here yet" unless given children
//     <EmptyState.Description>…</EmptyState.Description>
//     <EmptyState.Actions>…</EmptyState.Actions>
//   </EmptyState.Root>
//
// Its looks are the `sanEmptyState` slot recipe.

export const emptyStateTexts = { title: 'empty.title' } as const satisfies Record<string, KitKey>;
export type EmptyStateTranslations = Translations<keyof typeof emptyStateTexts>;

const { withProvider, withContext } = createSlotRecipeContext({ key: 'sanEmptyState' });
const TranslationsContext = createContext<EmptyStateTranslations | undefined>(undefined);

export interface EmptyStateRootProps extends HTMLChakraProps<'div'> {
  size?: 'sm' | 'md' | 'lg';
  // translations replaces the kit's default texts (the default title).
  translations?: EmptyStateTranslations;
  ref?: Ref<HTMLDivElement>;
}

const StyledRoot = withProvider<HTMLDivElement, HTMLChakraProps<'div'> & { size?: 'sm' | 'md' | 'lg' }>('div', 'root');

function EmptyStateRoot({ translations, ...rest }: EmptyStateRootProps) {
  return (
    <TranslationsContext.Provider value={translations}>
      <StyledRoot data-testid="empty-state" {...rest} />
    </TranslationsContext.Provider>
  );
}

export interface EmptyStatePartProps extends HTMLChakraProps<'div'> {
  ref?: Ref<HTMLDivElement>;
}

const StyledIndicator = withContext<HTMLDivElement, HTMLChakraProps<'div'>>('div', 'indicator');

function EmptyStateIndicator({ children, ...rest }: EmptyStatePartProps) {
  return (
    <StyledIndicator aria-hidden {...rest}>
      {children ?? <icons.empty />}
    </StyledIndicator>
  );
}

const StyledTitle = withContext<HTMLDivElement, HTMLChakraProps<'div'>>('div', 'title');

function EmptyStateTitle({ children, ...rest }: EmptyStatePartProps) {
  const texts = useTexts(emptyStateTexts, useContext(TranslationsContext));
  return <StyledTitle {...rest}>{children ?? texts.text('title')}</StyledTitle>;
}

const EmptyStateDescription = withContext<HTMLDivElement, EmptyStatePartProps>('div', 'description');
const EmptyStateActions = withContext<HTMLDivElement, EmptyStatePartProps>('div', 'actions');

export const EmptyState = {
  Root: EmptyStateRoot,
  Indicator: EmptyStateIndicator,
  Title: EmptyStateTitle,
  Description: EmptyStateDescription,
  Actions: EmptyStateActions,
};
