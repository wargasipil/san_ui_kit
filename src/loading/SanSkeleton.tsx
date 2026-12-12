import { chakra, type HTMLChakraProps } from '@chakra-ui/react';
import type { Ref } from 'react';
import { useRecipeStyles, useSlotStyles } from '../theme/recipe';
import type { loadingAreaRecipe, sanSkeletonRecipe } from './SanSkeleton.recipe';

// SanSkeleton is one grey placeholder shape in the layout of the content that
// is coming (guidelines section 6, "Loading", rule 1). App pages build their
// own skeletons from it; the kit's parts ship theirs (`loading` prop). It is
// hidden from screen readers: the LoadingArea around it says "Loading".
//
//   <SanSkeleton />                         one text line, full width
//   <SanSkeleton lines={3} />               a paragraph (the last line shorter)
//   <SanSkeleton shape="circle" boxSize="8" />
//   <SanSkeleton shape="block" h="32" />    a chart, an image
//   <SanSkeleton shape="pill" />            a badge

export type SkeletonShape = 'line' | 'block' | 'circle' | 'pill';

export interface SanSkeletonProps extends Omit<HTMLChakraProps<'div'>, 'children'> {
  shape?: SkeletonShape;
  // lines draws a paragraph of that many text lines (shape line only).
  lines?: number;
  ref?: Ref<HTMLDivElement>;
}

export function SanSkeleton({ shape = 'line', lines, css, ...rest }: SanSkeletonProps) {
  const styles = useRecipeStyles<typeof sanSkeletonRecipe>('sanSkeleton', { shape });
  const area = useSlotStyles<typeof loadingAreaRecipe>('sanLoadingArea');
  if (shape === 'line' && lines !== undefined && lines > 1) {
    return (
      <chakra.div css={[area.lines, css]} aria-hidden data-testid="skeleton" {...rest}>
        {Array.from({ length: lines }, (_, i) => (
          <chakra.div key={i} css={styles} w={i === lines - 1 ? '60%' : '100%'} />
        ))}
      </chakra.div>
    );
  }
  return <chakra.div css={[styles, css]} aria-hidden data-testid="skeleton" {...rest} />;
}
