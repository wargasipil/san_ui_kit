import { chakra, Stack } from '@chakra-ui/react';
import type { Account } from '../data';
import { AccountIcon } from './AccountIcon';

export interface AccountNameProps {
  account: Account;
  // lines are the small muted lines under the name (the masked number and
  // holder; on phones also the last activity).
  lines: readonly string[];
  size?: 'sm' | 'md';
}

// AccountName leads a row, a card and a choice in the forms: the type's
// icon, the name, and the identifying line under it.
export function AccountName({ account, lines, size = 'md' }: AccountNameProps) {
  return (
    <chakra.span display="flex" alignItems="center" gap="3" minW="0">
      <AccountIcon type={account.type} size={size} />
      <Stack as="span" gap="0" minW="0" textAlign="start">
        <chakra.span color="ink" fontWeight="medium" truncate>
          {account.name}
        </chakra.span>
        {lines.filter(Boolean).map((line, i) => (
          <chakra.span key={i} textStyle="xs" fontWeight="normal" color="ink.muted" truncate>
            {line}
          </chakra.span>
        ))}
      </Stack>
    </chakra.span>
  );
}
