import { Button, chakra } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import { PrinterIcon } from 'lucide-react';
import type { Sale } from '../selling';
import type { OrdersKey } from '../messages';
import { RowMenu, type SaleActions } from './RowMenu';

// RowActions end a sale's row: the fast button Receipt on finished sales
// (guidelines section 5, "Actions", rule 3) and the "..." (phone cards leave
// the "..." to the sale's page: menu false).
export function RowActions(props: { s: Sale; actions: SaleActions; fast?: boolean; menu?: boolean }) {
  const { s, actions, fast = true, menu = true } = props;
  const { t } = useT<OrdersKey>();
  return (
    <chakra.span display="flex" alignItems="center" justifyContent="flex-end" gap="1">
      {fast && s.status === 'done' && (
        <Button
          size="xs"
          variant="outline"
          aria-label={t('ord.receiptOf', { no: s.no })}
          onClick={(e) => {
            e.stopPropagation();
            actions.print(s);
          }}
          data-testid={`receipt-${s.no}`}
        >
          <PrinterIcon />
          {t('ord.receipt')}
        </Button>
      )}
      {menu && <RowMenu s={s} actions={actions} />}
    </chakra.span>
  );
}
