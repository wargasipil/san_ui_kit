import { chakra, createListCollection, Select } from '@chakra-ui/react';
import { formatMoney, useT } from '@wargasipil/san-ui-kit';
import { useMemo } from 'react';
import type { Account } from '../data';
import type { CashKey } from '../messages';
import { AccountIcon } from './AccountIcon';

export interface AccountSelectProps {
  accounts: readonly Account[];
  value: string | null;
  onChange(id: string): void;
  balance(id: string): number;
  testId?: string;
}

// AccountSelect chooses an account in the money dialogs: each choice shows
// the type's icon, the name and its balance on the right. Inside a Field it
// takes the field's label and invalid state.
export function AccountSelect({ accounts, value, onChange, balance, testId }: AccountSelectProps) {
  const { t, lang } = useT<CashKey>();
  const collection = useMemo(
    () => createListCollection({ items: [...accounts], itemToString: (a) => a.name, itemToValue: (a) => a.id }),
    [accounts],
  );
  const chosen = accounts.find((a) => a.id === value);
  const line = (a: Account) => (
    <chakra.span display="flex" alignItems="center" gap="2.5" w="full" minW="0">
      <AccountIcon type={a.type} size="sm" />
      <chakra.span fontWeight="medium" truncate flex="1" textAlign="start">
        {a.name}
      </chakra.span>
      <chakra.span textStyle="xs" color="ink.muted" whiteSpace="nowrap" fontVariantNumeric="tabular-nums">
        {t('cash.form.balanceOf', { amount: formatMoney(balance(a.id), lang) })}
      </chakra.span>
    </chakra.span>
  );
  return (
    <Select.Root
      collection={collection}
      value={value ? [value] : []}
      onValueChange={(d) => d.value[0] && onChange(d.value[0])}
      positioning={{ sameWidth: true }}
      data-testid={testId}
    >
      <Select.HiddenSelect />
      <Select.Control>
        <Select.Trigger minH="11" pe="10">
          {chosen ? line(chosen) : <Select.ValueText placeholder={t('cash.form.pick')} />}
        </Select.Trigger>
        <Select.IndicatorGroup>
          <Select.Indicator />
        </Select.IndicatorGroup>
      </Select.Control>
      <Select.Positioner>
        <Select.Content>
          {accounts.map((a) => (
            <Select.Item key={a.id} item={a} py="2" data-testid={testId ? `${testId}-${a.id}` : undefined}>
              {line(a)}
              <Select.ItemIndicator />
            </Select.Item>
          ))}
        </Select.Content>
      </Select.Positioner>
    </Select.Root>
  );
}
