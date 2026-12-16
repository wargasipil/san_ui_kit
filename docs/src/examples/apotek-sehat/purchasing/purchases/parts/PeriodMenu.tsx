import { Button, Menu, Portal } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import { CalendarIcon, ChevronDownIcon } from 'lucide-react';
import { type Period, periods } from '../filter';
import type { PoKey } from '../messages';

// PeriodMenu picks the months the list covers (this month first). It
// narrows the history: a PO that needs action shows in every period.
export function PeriodMenu({ period, onPeriod }: { period: Period; onPeriod(p: Period): void }) {
  const { t } = useT<PoKey>();
  return (
    <Menu.Root positioning={{ placement: 'bottom-start' }}>
      <Menu.Trigger asChild>
        <Button
          size="sm"
          variant="outline"
          hideBelow="md"
          aria-label={`${t('po.period')}: ${t(`po.period.${period}`)}`}
          data-testid="period"
        >
          <CalendarIcon />
          {t(`po.period.${period}`)}
          <ChevronDownIcon />
        </Button>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content minW="44">
            <Menu.RadioItemGroup value={period} onValueChange={({ value }) => onPeriod(value as Period)}>
              {periods.map((p) => (
                <Menu.RadioItem key={p} value={p}>
                  {t(`po.period.${p}`)}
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
