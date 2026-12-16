import { Box, Grid, useBreakpointValue } from '@chakra-ui/react';
import { confirm, useT } from '@wargasipil/san-ui-kit';
import { useEffect, useRef, useState } from 'react';
import type { Rx } from '../prescriptions';
import type { Sale } from '../sales';
import type { SellKey } from '../textsEn';
import { type CashierStart, useCashier } from '../useCashier';
import { CartPanel } from './CartPanel';
import { CashierBar } from './CashierBar';
import { CustomerDialog } from './CustomerDialog';
import { DoneDialog } from './DoneDialog';
import { KeyHints } from './KeyHints';
import { MedicineSearch } from './MedicineSearch';
import { PhoneCart } from './PhoneCart';
import { PhoneSearch } from './PhoneSearch';
import { RxDialog } from './RxDialog';

export interface CashierProps {
  start?: CashierStart;
  prescriptions: readonly Rx[];
  // today are the day's takings for the bar; they grow with each sale.
  today: { total: number; count: number };
  nextNo(): string;
  onDone?(sale: Sale): void;
  onExit(): void;
}

// Cashier is the full-screen cashier mode (no sidebar): on desktop the slim
// bar, the big search with its list on the left and the cart with the
// payment on the right, the keyboard keys F2 search, F4 customer, F5
// prescription, F8 finish and Esc back; on phones the search with + per
// result and the cart as a bar at the bottom that opens the cart and the
// payment. Finish shows the result window.
export function Cashier({ start, prescriptions, today, nextNo, onDone, onExit }: CashierProps) {
  const { t } = useT<SellKey>();
  const phone = useBreakpointValue({ base: true, md: false }, { ssr: false }) ?? false;
  const s = useCashier({ start, prescriptions, nextNo, onDone });
  const [picking, setPicking] = useState<'customer' | 'rx' | null>(null);
  const [sheet, setSheet] = useState(false);
  const search = useRef<HTMLInputElement>(null);

  const leave = async () => {
    if (s.lines.length === 0) return onExit();
    const ok = await confirm({
      title: t('sell.exitTitle'),
      description: t('sell.exitText', { n: s.items }),
      confirmLabel: t('sell.exitConfirm'),
    });
    if (ok) onExit();
  };

  // The keyboard keys, while no window is open over the cashier.
  const keys = useRef({ s, picking, leave });
  keys.current = { s, picking, leave };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const { s: now, picking: open, leave: exit } = keys.current;
      if (open || now.done || document.querySelector('[role=alertdialog]')) return;
      const act: Record<string, () => void> = {
        F2: () => search.current?.focus(),
        F4: () => setPicking('customer'),
        F5: () => setPicking('rx'),
        F8: () => now.finish(),
        Escape: () => void exit(),
      };
      const run = act[e.key];
      if (!run) return;
      e.preventDefault();
      run();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const panel = <CartPanel s={s} onPickCustomer={() => setPicking('customer')} onAttachRx={() => setPicking('rx')} />;
  const next = () => {
    s.newSale();
    setSheet(false);
    requestAnimationFrame(() => search.current?.focus());
  };

  return (
    <Box
      minH="100dvh"
      h={phone ? undefined : '100dvh'}
      overflow={phone ? undefined : 'hidden'}
      bg="page"
      display="flex"
      flexDirection="column"
      data-testid="cashier"
    >
      {phone ? (
        <>
          <PhoneSearch onAdd={s.add} onExit={() => void leave()} />
          <Box h="24" />
          <PhoneCart items={s.items} total={s.total} open={sheet} onOpenChange={setSheet}>
            {panel}
          </PhoneCart>
        </>
      ) : (
        <>
          <CashierBar today={today} onExit={() => void leave()} />
          <Grid
            templateColumns={{ md: 'minmax(0, 1fr) 24rem', lg: 'minmax(0, 1fr) 27rem' }}
            templateRows="minmax(0, 1fr)"
            flex="1"
            minH="0"
          >
            <Box display="flex" flexDirection="column" p="5" gap="4" minH="0" overflowY="auto">
              <MedicineSearch onAdd={s.add} inputRef={search} />
              <Box mt="auto">
                <KeyHints />
              </Box>
            </Box>
            <Box bg="surface" borderStartWidth="1px" borderColor="border" minH="0" display="flex" flexDirection="column" overflow="hidden">
              {panel}
            </Box>
          </Grid>
        </>
      )}
      <CustomerDialog open={picking === 'customer'} onClose={() => setPicking(null)} onPick={s.pickCustomer} />
      <RxDialog
        open={picking === 'rx'}
        list={s.activeRx}
        customer={s.customer?.id ?? null}
        onClose={() => setPicking(null)}
        onPick={s.attach}
      />
      <DoneDialog sale={s.done} onNext={next} />
    </Box>
  );
}
