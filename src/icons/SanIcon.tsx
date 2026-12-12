import { Icon, type IconProps } from '@chakra-ui/react';
import type { Ref } from 'react';
import { useRecipeStyles } from '../theme/recipe';
import { type IconName, icons, type LucideIcon } from './icons';
import type { sanIconRecipe } from './SanIcon.recipe';

// SanIcon draws one icon of the kit's map (`name`), or any other Lucide icon
// (`icon`), through Chakra's Icon at the kit's sizes. It is decorative by
// default (hidden from screen readers); give it a `label` when the icon alone
// carries meaning. Its looks are the `sanIcon` recipe.
//
//   <SanIcon name="run" />
//   <SanIcon name="failed" size="sm" color="fg.error" label="Failed" />
//   <SanIcon icon={KeyRoundIcon} />

type Glyph = { name: IconName; icon?: never } | { icon: LucideIcon; name?: never };

export type SanIconProps = Omit<IconProps, 'size' | 'as' | 'asChild' | 'children'> &
  Glyph & {
    // size: sm 16 px, md 20 px (default), lg 24 px; inherit is 1em.
    size?: 'sm' | 'md' | 'lg' | 'inherit';
    // label makes the icon an image with this name for screen readers.
    label?: string;
    ref?: Ref<SVGSVGElement>;
  };

export function SanIcon({ name, icon, size = 'md', label, css, ...rest }: SanIconProps) {
  const styles = useRecipeStyles<typeof sanIconRecipe>('sanIcon', { size });
  const Glyph = icon ?? icons[name as IconName];
  return (
    <Icon
      asChild
      css={[styles, css]}
      data-icon={name}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? 'img' : undefined}
      {...rest}
    >
      <Glyph />
    </Icon>
  );
}
