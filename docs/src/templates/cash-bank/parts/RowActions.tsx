import { Button, chakra } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import { ArrowLeftRightIcon } from 'lucide-react';
import type { Account } from '../data';
import type { CashKey } from '../messages';
import { type AccountActions, AccountMenu } from './AccountMenu';

// RowActions ends an account's row: the fast button Move (the frequent step
// for an account, guidelines section 5, "Actions", rule 3) and the "...".
export function RowActions({ account, actions }: { account: Account; actions: AccountActions }) {
  const { t } = useT<CashKey>();
  return (
    <chakra.span display="flex" alignItems="center" justifyContent="flex-end" gap="1">
      <Button
        size="xs"
        variant="outline"
        aria-label={t('cash.moveFrom', { name: account.name })}
        onClick={(e) => {
          e.stopPropagation();
          actions.move(account);
        }}
        data-testid={`move-${account.id}`}
      >
        <ArrowLeftRightIcon />
        {t('cash.moveShort')}
      </Button>
      <AccountMenu account={account} actions={actions} />
    </chakra.span>
  );
}
