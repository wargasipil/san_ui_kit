import {
  type RecipeDefinition,
  type RecipeVariantProps,
  type SlotRecipeDefinition,
  type SystemStyleObject,
  useRecipe,
  useSlotRecipe,
} from '@chakra-ui/react';

// Hooks that read a kit recipe from the Chakra system by its key. The system
// is the source of the looks: an app that registers its own recipe under the
// same key restyles the component without touching its code. The recipe type
// parameter only gives the variant props and slot names their types.

type SlotsOf<R> = R extends SlotRecipeDefinition<infer S, never> ? S : R extends SlotRecipeDefinition<infer S> ? S : never;

// useSlotStyles returns the styles of every slot of the slot recipe `key`.
export function useSlotStyles<R extends SlotRecipeDefinition<string>>(
  key: string,
  variants?: RecipeVariantProps<R>,
): Record<SlotsOf<R>, SystemStyleObject> {
  const recipe = useSlotRecipe({ key });
  return recipe(variants as never) as Record<SlotsOf<R>, SystemStyleObject>;
}

// useRecipeStyles returns the styles of the (one-part) recipe `key`.
export function useRecipeStyles<R extends RecipeDefinition>(
  key: string,
  variants?: RecipeVariantProps<R>,
): SystemStyleObject {
  const recipe = useRecipe({ key });
  return recipe(variants as never);
}
