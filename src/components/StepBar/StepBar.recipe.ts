import { defineSlotRecipe } from '@chakra-ui/react';

// The looks of StepBar, registered in the kit's system as `sanStepBar`: thin
// rounded segments, brand indigo up to the current step, the muted border
// colour after it.
export const stepBarRecipe = defineSlotRecipe({
  className: 'san-step-bar',
  slots: ['root', 'segment'],
  base: {
    root: { display: 'flex', gap: '1.5', w: 'full' },
    segment: {
      flex: '1',
      h: '1',
      rounded: 'full',
      bg: 'bg.emphasized',
      transition: 'background-color 0.2s',
      '&[data-state=complete], &[data-state=current]': { bg: 'brand.solid' },
    },
  },
});
