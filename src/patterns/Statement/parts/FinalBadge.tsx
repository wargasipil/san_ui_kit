import { chakra, type SystemStyleObject } from '@chakra-ui/react';
import { icons } from '../../../icons';
import type { Texts } from '../../../i18n/context';
import type { StatementTextName } from '../texts';

interface FinalBadgeProps {
  texts: Texts<StatementTextName>;
  css: SystemStyleObject;
}

// FinalBadge marks a closed period (rule 5): a lock and "Final", green. Its
// hint says the transactions in it can no longer be edited.
export function FinalBadge({ texts, css }: FinalBadgeProps) {
  return (
    <chakra.span css={css} data-testid="statement-final">
      <icons.locked aria-hidden />
      {texts.text('final')}
      <chakra.span srOnly>: {texts.text('finalHint')}</chakra.span>
    </chakra.span>
  );
}
