import { chakra, type HTMLChakraProps } from '@chakra-ui/react';
import type { ReactNode, Ref } from 'react';
import { type Translations, useTexts } from '../i18n/context';
import type { KitKey } from '../i18n/translate';
import { useSlotStyles } from '../theme/recipe';
import type { loadingAreaRecipe } from './SanSkeleton.recipe';

// LoadingArea holds a skeleton while content loads: screen readers hear
// "Loading…" once (a polite status), and after 10 s (useLoadingState's
// `slow`) the line "Still loading… slow connection?" shows under the shapes.
//
//   const load = useLoadingState(loading);
//   if (load.show) return <LoadingArea slow={load.slow}><SanSkeleton lines={3} /></LoadingArea>;

export const loadingTexts = { label: 'loading.label', slow: 'loading.slow' } as const satisfies Record<string, KitKey>;
export type LoadingTranslations = Translations<keyof typeof loadingTexts>;

export interface LoadingAreaProps extends HTMLChakraProps<'div'> {
  // slow shows the slow-connection line.
  slow?: boolean;
  // label replaces the spoken "Loading…" (for example "Loading runs…").
  label?: string;
  children?: ReactNode;
  translations?: LoadingTranslations;
  ref?: Ref<HTMLDivElement>;
}

export function LoadingArea({ slow = false, label, children, translations, css, ...rest }: LoadingAreaProps) {
  const texts = useTexts(loadingTexts, translations);
  const styles = useSlotStyles<typeof loadingAreaRecipe>('sanLoadingArea');
  return (
    <chakra.div css={[styles.root, css]} aria-busy data-testid="loading-area" data-slow={slow ? '' : undefined} {...rest}>
      <chakra.span role="status" srOnly>
        {label ?? texts.text('label')}
      </chakra.span>
      {children}
      {slow && (
        <chakra.p css={styles.note} role="status" data-testid="loading-slow">
          {texts.text('slow')}
        </chakra.p>
      )}
    </chakra.div>
  );
}
