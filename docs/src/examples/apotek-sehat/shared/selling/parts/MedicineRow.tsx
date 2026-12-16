import { Badge, chakra, HStack, Text } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import { PillIcon } from 'lucide-react';
import type { Medicine } from '../data';
import type { SellKey } from '../textsEn';
import { money, packText, unitText } from '../words';

export interface MedicineRowProps {
  m: Medicine;
  id: string;
  active: boolean;
  onPick(): void;
  onHover(): void;
}

// MedicineRow is one search result of the cashier on desktop: a thumbnail,
// the name with "needs Rx", the code, pack and stock, the price and the bulk
// price. It is an option of the search's list: the arrow keys light it up,
// Enter or a click adds it to the cart.
export function MedicineRow({ m, id, active, onPick, onHover }: MedicineRowProps) {
  const { t, lang } = useT<SellKey>();
  return (
    <chakra.li
      id={id}
      role="option"
      aria-selected={active}
      display="flex"
      alignItems="center"
      gap="3"
      px="3"
      py="2.5"
      cursor="pointer"
      bg={active ? 'brand.subtle' : 'surface'}
      _hover={{ bg: active ? 'brand.subtle' : 'gray.subtle' }}
      borderBottomWidth="1px"
      borderColor="border"
      _last={{ borderBottomWidth: '0' }}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onPick}
      onMouseEnter={onHover}
      data-testid={`result-${m.sku}`}
    >
      <chakra.span display="flex" alignItems="center" justifyContent="center" boxSize="10" rounded="md" bg="brand.subtle" color="brand.fg" flexShrink={0}>
        <PillIcon size={18} />
      </chakra.span>
      <chakra.span flex="1" minW="0">
        <HStack gap="2">
          <Text fontWeight="semibold" truncate>
            {m.name}
          </Text>
          {m.rx && (
            <Badge colorPalette="orange" variant="subtle" size="sm">
              {t('sell.rxBadge')}
            </Badge>
          )}
        </HStack>
        <Text textStyle="xs" color="ink.muted" truncate>
          {m.sku} · {packText(t, m)} · {t('sell.stock', { n: m.stock, unit: unitText(t, m.unit) })}
        </Text>
      </chakra.span>
      <chakra.span textAlign="end" flexShrink={0}>
        <Text fontWeight="bold" fontVariantNumeric="tabular-nums">
          {money(m.price, lang)}
        </Text>
        {m.tier && (
          <Text textStyle="xs" color="green.fg" fontVariantNumeric="tabular-nums">
            {t('sell.bulk', { min: m.tier.min, unit: unitText(t, m.unit), price: money(m.tier.price, lang) })}
          </Text>
        )}
      </chakra.span>
    </chakra.li>
  );
}
