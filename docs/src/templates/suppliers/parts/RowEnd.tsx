import { Button, chakra } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import { WalletIcon } from 'lucide-react';
import type { SupplierRow } from '../filter';
import type { SupKey } from '../messages';
import { type RowActions, RowMenu } from './RowMenu';

// RowEnd ends a supplier's row: the fast button Pay, only while the shop owes
// it money (guidelines section 5, "Actions", rule 3: a fast operational
// action shown only when it applies), then the "...".
export function RowEnd({ row, actions }: { row: SupplierRow; actions: RowActions }) {
  const { t } = useT<SupKey>();
  return (
    <chakra.span display="flex" alignItems="center" justifyContent="flex-end" gap="1">
      {row.debt.amount > 0 && row.s.status === 'active' && (
        <Button
          size="xs"
          variant="outline"
          aria-label={t('sup.row.payLabel', { name: row.s.name })}
          onClick={(e) => {
            e.stopPropagation();
            actions.pay(row.s);
          }}
          data-testid={`pay-${row.s.code}`}
        >
          <WalletIcon />
          {t('sup.row.pay')}
        </Button>
      )}
      <RowMenu s={row.s} actions={actions} />
    </chakra.span>
  );
}
