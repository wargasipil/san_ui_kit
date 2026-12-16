import { Button, Grid } from '@chakra-ui/react';
import { PageHeader, useT } from '@wargasipil/san-ui-kit';
import { ShoppingCartIcon } from 'lucide-react';
import { hrefOf } from '../dashboard';
import { cashierNumbers, cashierTodos, type Period, shift } from '../data';
import type { SdKey } from '../messages';
import { CashierTiles } from './CashierTiles';
import { OpenPosBar } from './OpenPosBar';
import { Panel } from './Panel';
import { PeriodMenu } from './PeriodMenu';
import { ShiftChart } from './ShiftChart';
import { TodoList } from './TodoList';

export interface CashierViewProps {
  period: Period;
  onPeriod(period: Period): void;
  phone: boolean;
  day: string;
}

// CashierView is a cashier's dashboard: her own shift only. The greeting
// with the shift, the period (her own performance over 7 days or the month,
// so no separate "My performance" page) and the big Open cashier; her
// tiles; her sales per hour next to For this shift. On a phone: the tiles,
// For this shift, the chart, and Open cashier as a bar at the bottom.
export function CashierView({ period, onPeriod, phone, day }: CashierViewProps) {
  const { t } = useT<SdKey>();
  const pos = hrefOf({ page: 'pos' });

  return (
    <>
      <PageHeader.Root>
        <PageHeader.Title>{t('sd.hello', { name: shift.name })}</PageHeader.Title>
        <PageHeader.Description>
          {t('sd.shiftLine', { warehouse: shift.warehouse, from: shift.from, to: shift.to })}
        </PageHeader.Description>
        <PageHeader.Actions>
          <PeriodMenu value={period} onChange={onPeriod} />
          {!phone && (
            <Button asChild colorPalette="brand" size="lg" data-testid="open-pos">
              <a href={pos}>
                <ShoppingCartIcon />
                {t('sd.openPos')}
              </a>
            </Button>
          )}
        </PageHeader.Actions>
      </PageHeader.Root>

      <CashierTiles numbers={cashierNumbers[period]} period={period} phone={phone} />

      <Grid templateColumns={{ base: '1fr', lg: '3fr 2fr' }} gap="4" mt="4">
        <Panel title={t(period === 'today' ? 'sd.my.hourly' : 'sd.my.daily')} order={{ base: 2, lg: 1 }}>
          <ShiftChart period={period} phone={phone} day={day} />
        </Panel>
        <Panel title={t('sd.shift.title')} order={{ base: 1, lg: 2 }}>
          <TodoList todos={cashierTodos} />
        </Panel>
      </Grid>

      {phone && <OpenPosBar href={pos} />}
    </>
  );
}
