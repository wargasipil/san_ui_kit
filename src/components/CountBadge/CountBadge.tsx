import { chakra, type HTMLChakraProps } from '@chakra-ui/react';
import type { Ref } from 'react';
import { useRecipeStyles } from '../../theme/recipe';
import type { countBadgeRecipe } from './CountBadge.recipe';

// CountBadge is the red number pill of unread items: at least 18 px high,
// "99+" above `max`, nothing at 0. `placement="corner"` puts it on the
// top-right corner of its (position: relative) parent, such as a bell, with a
// 2 px ring in the surface colour around it (set --san-badge-ring to match
// another background).
//
// The number is drawn by CSS and hidden from screen readers: the control it
// sits on names the count itself (a bell labelled "Notifications, 3 unread").
// Its looks are the `sanCountBadge` recipe.

export interface CountBadgeProps extends Omit<HTMLChakraProps<'span'>, 'children'> {
  count: number;
  // max is the largest number shown; above it the badge reads "99+".
  max?: number;
  placement?: 'inline' | 'corner';
  ref?: Ref<HTMLSpanElement>;
}

// countText is what the badge shows: '' at 0 or below, "max+" above max.
export function countText(count: number, max = 99): string {
  if (!(count > 0)) return '';
  return count > max ? `${max}+` : String(Math.floor(count));
}

export function CountBadge({ count, max = 99, placement = 'inline', css, ...rest }: CountBadgeProps) {
  const styles = useRecipeStyles<typeof countBadgeRecipe>('sanCountBadge', { placement });
  const text = countText(count, max);
  if (!text) return null;
  return <chakra.span css={[styles, css]} data-count={text} aria-hidden data-testid="count-badge" {...rest} />;
}
