import { Button, Menu, Portal } from '@chakra-ui/react';
import { dateNames, formatMonth, icons, useT } from '@wargasipil/san-ui-kit';
import type { CashKey } from '../messages';

export interface Month {
  year: number;
  month: number;
}

export interface MonthMenuProps {
  months: readonly Month[];
  value: Month;
  onChange(month: Month): void;
}

const keyOf = (m: Month) => `${m.year}-${m.month}`;

// MonthMenu picks the month a statement shows ("Dec 2026"), from the months
// the account has movements in, newest first.
export function MonthMenu({ months, value, onChange }: MonthMenuProps) {
  const { t, lang } = useT<CashKey>();
  const short = (m: Month) => `${dateNames[lang].months[m.month - 1]} ${m.year}`;
  const pick = (key: string) => {
    const m = months.find((x) => keyOf(x) === key);
    if (m) onChange(m);
  };
  return (
    <Menu.Root positioning={{ placement: 'bottom-end' }} onSelect={({ value: key }) => pick(key)}>
      <Menu.Trigger asChild>
        <Button
          size="sm"
          variant="outline"
          aria-label={t('cash.statement.month', { month: short(value) })}
          data-testid="month-menu"
        >
          <icons.calendar />
          {short(value)}
        </Button>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content minW="40">
            {months.map((m) => (
              <Menu.Item key={keyOf(m)} value={keyOf(m)} fontWeight={keyOf(m) === keyOf(value) ? 'semibold' : undefined}>
                {formatMonth(m.year, m.month, lang)}
              </Menu.Item>
            ))}
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}
