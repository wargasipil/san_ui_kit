import { Badge, Button, chakra, Flex, HStack, Text } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import { LogOutIcon, PillIcon, UserIcon, WarehouseIcon } from 'lucide-react';
import { cashier, warehouse } from '../data';
import type { SellKey } from '../textsEn';
import { money } from '../words';

export interface CashierBarProps {
  today: { total: number; count: number };
  onExit(): void;
}

// CashierBar is the slim bar of the full-screen cashier on desktop (no
// sidebar): the app icon and "Cashier", the warehouse, the cashier and
// shift, today's takings in green and Leave cashier.
export function CashierBar({ today, onExit }: CashierBarProps) {
  const { t, lang } = useT<SellKey>();
  return (
    <Flex as="header" align="center" gap="3" px="4" h="14" bg="surface" borderBottomWidth="1px" borderColor="border" flexShrink={0}>
      <chakra.span display="flex" alignItems="center" justifyContent="center" boxSize="8" rounded="md" bg="gray.800" color="white">
        <PillIcon size={16} />
      </chakra.span>
      <Text as="h1" fontWeight="bold" textStyle="lg">
        {t('sell.title')}
      </Text>
      <Badge variant="subtle" colorPalette="brand" size="lg" rounded="full">
        <WarehouseIcon />
        {warehouse}
      </Badge>
      <Badge variant="subtle" colorPalette="brand" size="lg" rounded="full">
        <UserIcon />
        {t('sell.shift', { name: cashier.name, time: cashier.shift })}
      </Badge>
      <HStack ms="auto" gap="3">
        <Badge variant="subtle" colorPalette="green" size="lg" rounded="full" data-testid="pos-today">
          {t('sell.today', { total: money(today.total, lang), n: today.count })}
        </Badge>
        <Button size="sm" variant="outline" onClick={onExit} data-testid="pos-exit">
          <LogOutIcon />
          {t('sell.exit')}
        </Button>
      </HStack>
    </Flex>
  );
}
