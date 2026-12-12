import { useSlotStyles } from '../../theme/recipe';
import type { jobDialogRecipe } from './JobDialog.recipe';

// useJobDialogStyles reads the `sanJobDialog` slot recipe.
export function useJobDialogStyles() {
  return useSlotStyles<typeof jobDialogRecipe>('sanJobDialog');
}
