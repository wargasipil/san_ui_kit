import { IconButton, type IconButtonProps } from '@chakra-ui/react';
import type { Ref } from 'react';
import { icons } from '../../icons';
import { type Translations, useTexts } from '../../i18n/context';
import type { KitKey } from '../../i18n/translate';
import { useRecipeStyles } from '../../theme/recipe';
import type { backButtonRecipe } from './BackButton.recipe';

// BackButton is the arrow that goes back one level (a child page to its
// list). With `href` it is a link; otherwise it runs onClick, and without
// onClick it goes back in the browser's history. 44 px on phones, brand
// coloured. Its looks are the `sanBackButton` recipe.

export const backButtonTexts = { label: 'page.back' } as const satisfies Record<string, KitKey>;
export type BackButtonTranslations = Translations<keyof typeof backButtonTexts>;

export interface BackButtonProps extends Omit<IconButtonProps, 'children' | 'asChild'> {
  href?: string;
  translations?: BackButtonTranslations;
  ref?: Ref<HTMLButtonElement>;
}

export function BackButton({ href, onClick, translations, css, ...rest }: BackButtonProps) {
  const texts = useTexts(backButtonTexts, translations);
  const styles = useRecipeStyles<typeof backButtonRecipe>('sanBackButton');
  return (
    <IconButton
      asChild={!!href}
      variant="ghost"
      size="md"
      css={[styles, css]}
      aria-label={texts.text('label')}
      onClick={(e) => {
        onClick?.(e);
        if (!href && !onClick) history.back();
      }}
      data-testid="back-button"
      {...rest}
    >
      {href ? (
        <a href={href}>
          <icons.back />
        </a>
      ) : (
        <icons.back />
      )}
    </IconButton>
  );
}
