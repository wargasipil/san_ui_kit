import { Button, Menu, Portal } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import { CalendarIcon, ChevronDownIcon } from 'lucide-react';
import { type Period, periods } from '../data';
import type { SdKey } from '../messages';

export interface PeriodMenuProps {
  value: Period;
  onChange(period: Period): void;
}

// PeriodMenu is the header's period button (Today, Last 7 days, This month):
// the tiles and the lists follow it; the 7-day chart stays.
export function PeriodMenu({ value, onChange }: PeriodMenuProps) {
  const { t } = useT<SdKey>();
  const text = t(`sd.period.${value}`);
  return (
    <Menu.Root positioning={{ placement: 'bottom-end' }}>
      <Menu.Trigger asChild>
        <Button variant="outline" bg="surface" size="sm" aria-label={`${t('sd.period.label')}: ${text}`} data-testid="period">
          <CalendarIcon />
          {text}
          <ChevronDownIcon />
        </Button>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content minW="44">
            <Menu.RadioItemGroup value={value} onValueChange={(d) => onChange(d.value as Period)}>
              {periods.map((p) => (
                <Menu.RadioItem key={p} value={p} data-testid={`period-${p}`}>
                  {t(`sd.period.${p}`)}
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
