import { useSlotStyles } from '../../theme/recipe';
import type { accountRecipe } from './Account.recipe';

// useAccountStyles reads the `sanAccount` slot recipe.
export function useAccountStyles() {
  return useSlotStyles<typeof accountRecipe>('sanAccount');
}
