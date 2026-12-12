import { chakra, type HTMLChakraProps } from '@chakra-ui/react';
import type { ReactNode, Ref } from 'react';
import { icons } from '../../icons';
import { useRecipeStyles } from '../../theme/recipe';
import type { avatarRecipe } from './Avatar.recipe';

// Avatar is the round picture of a person: the Lucide person icon in a soft
// brand circle, or the person's photo when `src` is given. The kit never shows
// initials. It is decorative (hidden from screen readers): the button or card
// around it carries the person's name. Its looks are the `sanAvatar` recipe.

export interface AvatarProps extends Omit<HTMLChakraProps<'span'>, 'children'> {
  // src is a photo URL; without it the person icon shows.
  src?: string;
  // size: sm 32 px (bars, menus), md 40 px, lg 56 px (profile cards).
  size?: 'sm' | 'md' | 'lg';
  // icon replaces the person icon.
  icon?: ReactNode;
  ref?: Ref<HTMLSpanElement>;
}

export function Avatar({ src, size = 'sm', icon, css, ...rest }: AvatarProps) {
  const styles = useRecipeStyles<typeof avatarRecipe>('sanAvatar', { size });
  return (
    <chakra.span css={[styles, css]} aria-hidden data-testid="avatar" {...rest}>
      {src ? <img src={src} alt="" /> : (icon ?? <icons.user />)}
    </chakra.span>
  );
}
