import { Button, Menu, Portal } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import { CalendarIcon, ChevronDownIcon } from 'lucide-react';
import type { StkKey } from '../messages';
import { type Period, periods } from '../movementFilter';

// PeriodMenu picks the days the movements cover (today first). From md on;
// phones pick the period in the filter sheet (PhoneFilters).
export function PeriodMenu({ period, onPeriod }: { period: Period; onPeriod(p: Period): void }) {
  const { t } = useT<StkKey>();
  const label = t(`stk.period.${period}`);
  return (
    <Menu.Root positioning={{ placement: 'bottom-start' }}>
      <Menu.Trigger asChild>
        <Button
          size="sm"
          variant="outline"
          hideBelow="md"
          aria-label={`${t('stk.mov.period')}: ${label}`}
          data-testid="period"
        >
          <CalendarIcon />
          {label}
          <ChevronDownIcon />
        </Button>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content minW="44">
            <Menu.RadioItemGroup value={period} onValueChange={({ value }) => onPeriod(value as Period)}>
              {periods.map((p) => (
                <Menu.RadioItem key={p} value={p} data-testid={`period-${p}`}>
                  {t(`stk.period.${p}`)}
                  <Menu.ItemIndicator />
                </Menu.RadioItem>
              ))}
            </Menu.RadioItemGroup>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}
