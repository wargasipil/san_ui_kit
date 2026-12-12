import { chakra, type SystemStyleObject, VisuallyHidden } from '@chakra-ui/react';
import type { Texts } from '../../../i18n/context';
import type { PasswordInputTexts } from '../texts';
import type { PasswordStrength } from '../strength';

// StrengthMeter is the bar under a new password: four segments filled up to
// the score, coloured by the level, and the level's word. The word is read
// out politely as it changes; the bar itself is decoration.

export interface StrengthMeterProps {
  strength: PasswordStrength;
  texts: Texts<PasswordInputTexts>;
  styles: Record<'meter' | 'bar' | 'segment' | 'level', SystemStyleObject>;
}

export function StrengthMeter({ strength, texts, styles }: StrengthMeterProps) {
  const { score, level } = strength;
  return (
    <chakra.div css={styles.meter} data-level={level} data-testid="password-strength">
      <chakra.div css={styles.bar} aria-hidden>
        {[1, 2, 3, 4].map((n) => (
          <chakra.span key={n} css={styles.segment} data-filled={n <= score ? '' : undefined} />
        ))}
      </chakra.div>
      <chakra.div css={styles.level} aria-live="polite">
        {level !== 'empty' && (
          <>
            <VisuallyHidden>{texts.text('strength')} </VisuallyHidden>
            {texts.text(level)}
          </>
        )}
      </chakra.div>
    </chakra.div>
  );
}
