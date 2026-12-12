import { Button, chakra } from '@chakra-ui/react';
import type { Texts } from '../../i18n/context';
import { useSlotStyles } from '../../theme/recipe';
import type { pickerFieldRecipe } from '../PickerField.recipe';
import type { PickerTexts } from '../texts';

// PickerLinks is the row under a calendar: "Today" (brand) on the left and
// "Clear" (muted) on the right, each 44 px high.

export interface PickerLinksProps {
  onToday?(): void;
  // todayDisabled when today is blocked or out of range.
  todayDisabled?: boolean;
  onClear?(): void;
  texts: Texts<PickerTexts>;
}

export function PickerLinks({ onToday, todayDisabled, onClear, texts }: PickerLinksProps) {
  const styles = useSlotStyles<typeof pickerFieldRecipe>('sanPickerField');
  return (
    <chakra.div css={styles.links}>
      {onToday ? (
        <Button variant="plain" size="sm" css={styles.link} onClick={onToday} disabled={todayDisabled}>
          {texts.text('today')}
        </Button>
      ) : (
        <span />
      )}
      {onClear && (
        <Button variant="plain" size="sm" css={styles.link} data-tone="muted" onClick={onClear}>
          {texts.text('clear')}
        </Button>
      )}
    </chakra.div>
  );
}
