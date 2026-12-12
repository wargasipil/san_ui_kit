import { chakra, type HTMLChakraProps } from '@chakra-ui/react';
import type { Ref } from 'react';
import { type Translations, useTexts } from '../../i18n/context';
import type { KitKey } from '../../i18n/translate';
import { useSlotStyles } from '../../theme/recipe';
import type { stepBarRecipe } from './StepBar.recipe';

// StepBar shows how far a short flow is (forgot password: email, code, new
// password): one segment per step, filled in brand indigo up to the current
// step. Screen readers hear "Step 2 of 3". Its looks are the `sanStepBar`
// slot recipe.
//
//   <StepBar count={3} value={2} />

export const stepBarTexts = { label: 'step.label' } as const satisfies Record<string, KitKey>;
export type StepBarTranslations = Translations<keyof typeof stepBarTexts>;

export interface StepBarProps extends Omit<HTMLChakraProps<'div'>, 'children'> {
  // count is the number of steps.
  count: number;
  // value is the current step, from 1.
  value: number;
  translations?: StepBarTranslations;
  ref?: Ref<HTMLDivElement>;
}

export function StepBar({ count, value, translations, css, ...rest }: StepBarProps) {
  const texts = useTexts(stepBarTexts, translations);
  const styles = useSlotStyles<typeof stepBarRecipe>('sanStepBar');
  const total = Math.max(1, Math.floor(count));
  const current = Math.min(total, Math.max(1, Math.floor(value)));
  const label = texts.text('label', { n: current, total });
  return (
    <chakra.div
      role="progressbar"
      aria-label={label}
      aria-valuemin={1}
      aria-valuemax={total}
      aria-valuenow={current}
      aria-valuetext={label}
      data-testid="step-bar"
      css={[styles.root, css]}
      {...rest}
    >
      {Array.from({ length: total }, (_, i) => (
        <chakra.span
          key={i}
          data-state={i + 1 < current ? 'complete' : i + 1 === current ? 'current' : 'upcoming'}
          css={styles.segment}
        />
      ))}
    </chakra.div>
  );
}
