import { chakra, HStack, Kbd, Text } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import type { SellKey } from '../textsEn';

const keys = [
  { key: 'F2', label: 'sell.key.search' },
  { key: 'F4', label: 'sell.key.customer' },
  { key: 'F5', label: 'sell.key.rx' },
  { key: 'F8', label: 'sell.key.finish' },
  { key: 'Esc', label: 'sell.key.back' },
] as const;

// KeyHints show the cashier's keyboard keys at the bottom of the screen.
export function KeyHints() {
  const { t } = useT<SellKey>();
  return (
    <chakra.ul display="flex" gap="4" flexWrap="wrap" aria-label={t('sell.keys')} data-testid="pos-keys">
      {keys.map((k) => (
        <HStack as="li" key={k.key} gap="1.5">
          <Kbd size="sm">{k.key}</Kbd>
          <Text textStyle="xs" color="ink.muted">
            {t(k.label)}
          </Text>
        </HStack>
      ))}
    </chakra.ul>
  );
}
