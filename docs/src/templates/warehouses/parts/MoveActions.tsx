import { BusyButton, useT } from '@wargasipil/san-ui-kit';
import { CheckIcon } from 'lucide-react';
import type { Move } from '../history';
import type { WhKey } from '../messages';

// MoveActions ends a move's row: a request that waits gets the fast button
// Confirm (it moves the stock now); a finished move has none.
export function MoveActions({ m, onConfirm }: { m: Move; onConfirm(m: Move): unknown }) {
  const { t } = useT<WhKey>();
  if (m.status !== 'requested') return null;
  return (
    <BusyButton
      size="xs"
      variant="outline"
      aria-label={t('wh.mv.confirmOf', { no: m.no })}
      onClick={async (e) => {
        e.stopPropagation();
        await onConfirm(m);
      }}
      data-testid={`confirm-${m.no}`}
    >
      <CheckIcon />
      {t('wh.mv.confirm')}
    </BusyButton>
  );
}
