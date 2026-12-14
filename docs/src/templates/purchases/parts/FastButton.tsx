import { Button } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import { PackageCheckIcon, SendIcon, WalletIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import type { BuyOrder } from '../buying';
import type { PoKey } from '../messages';
import { type NextAction, nextAction } from '../status';
import type { PoActions } from './RowMenu';

export const actionIcons: Record<NextAction, ReactNode> = {
  send: <SendIcon />,
  receive: <PackageCheckIcon />,
  receiveRest: <PackageCheckIcon />,
  pay: <WalletIcon />,
};

// runAction runs a PO's next action.
export function runAction(a: NextAction, o: BuyOrder, actions: PoActions) {
  if (a === 'send') actions.send(o);
  else if (a === 'pay') actions.pay(o);
  else actions.receive(o);
}

// FastButton is a row's fast button; it follows the PO's state: Send a
// draft, Receive the goods, Receive the rest, Pay the bill; none once paid
// (guidelines section 5, "Actions", rule 3). On phones it is the card's
// full-width button.
export function FastButton({ o, actions, full = false }: { o: BuyOrder; actions: PoActions; full?: boolean }) {
  const { t } = useT<PoKey>();
  const a = nextAction(o);
  if (!a) return null;
  const label = t(`po.act.${a}`);
  return (
    <Button
      size={full ? 'sm' : 'xs'}
      variant="outline"
      w={full ? 'full' : undefined}
      aria-label={t('po.actOf', { action: label, no: o.no })}
      onClick={(e) => {
        e.stopPropagation();
        runAction(a, o, actions);
      }}
      data-testid={`fast-${o.no}`}
    >
      {actionIcons[a]}
      {label}
    </Button>
  );
}
