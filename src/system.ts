import { createSystem, defaultConfig, defineConfig, mergeConfigs } from '@chakra-ui/react';
import { recipes, slotRecipes } from './recipes';
import { tokensConfig } from './theme/config';

// The kit's Chakra system: Chakra's default config, the kit's tokens
// (src/theme/config.ts) and the recipe of every kit component. It lives at
// the top of src/ because it collects recipes from every layer.

// config is the kit's Chakra config; extend it with mergeConfigs and pass the
// result to createSystem for an app's own system.
export const config = mergeConfigs(tokensConfig, defineConfig({ theme: { recipes, slotRecipes } }));

// system is passed to ChakraProvider (SanProvider does it for you).
export const system = createSystem(defaultConfig, config);
