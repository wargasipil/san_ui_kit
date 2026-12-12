import { chakra, type SystemStyleObject, VisuallyHidden } from '@chakra-ui/react';
import { icons } from '../../../icons';
import type { Texts } from '../../../i18n/context';
import { MIN_PASSWORD_LENGTH, type PasswordRuleResult } from '../strength';
import type { PasswordInputTexts } from '../texts';

// RuleList is the live checklist under a new password: each rule with a
// green check once met, a dashed circle before. Each line also says "done" or
// "not yet" to screen readers; the field points at the list with
// aria-describedby.

const defaultLabel = { length: 'ruleLength', number: 'ruleNumber', capital: 'ruleCapital' } as const;

export interface RuleListProps {
  id: string;
  results: PasswordRuleResult[];
  texts: Texts<PasswordInputTexts>;
  styles: Record<'rules' | 'rule' | 'ruleIcon', SystemStyleObject>;
}

export function RuleList({ id, results, texts, styles }: RuleListProps) {
  return (
    <chakra.ul id={id} css={styles.rules} aria-label={texts.text('rules')} data-testid="password-rules">
      {results.map(({ rule, passed }) => {
        const key = defaultLabel[rule.id as keyof typeof defaultLabel];
        const label = rule.label ?? (key ? texts.text(key, { n: MIN_PASSWORD_LENGTH }) : rule.id);
        const Icon = passed ? icons.passed : icons.pending;
        return (
          <chakra.li key={rule.id} css={styles.rule} data-passed={passed ? '' : undefined}>
            <chakra.span css={styles.ruleIcon} aria-hidden>
              <Icon />
            </chakra.span>
            {label}
            <VisuallyHidden>: {texts.text(passed ? 'ruleMet' : 'ruleUnmet')}</VisuallyHidden>
          </chakra.li>
        );
      })}
    </chakra.ul>
  );
}
