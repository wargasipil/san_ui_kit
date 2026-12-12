import { useSlotStyles } from '../../theme/recipe';
import type { notificationsRecipe } from './Notifications.recipe';

// useNotificationStyles reads the `sanNotifications` slot recipe.
export function useNotificationStyles() {
  return useSlotStyles<typeof notificationsRecipe>('sanNotifications');
}
