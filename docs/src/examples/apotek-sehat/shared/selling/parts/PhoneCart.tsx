import { Box, chakra, CloseButton, Drawer, Flex, Portal, Text } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import { ChevronRightIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import type { SellKey } from '../textsEn';
import { money } from '../words';

export interface PhoneCartProps {
  items: number;
  total: number;
  open: boolean;
  onOpenChange(open: boolean): void;
  // children is the cart and payment shown in the sheet.
  children: ReactNode;
}

// PhoneCart is the cart on a phone: a solid bar at the bottom ("6 · Cart ·
// Rp 102,500 · Pay") that opens the cart and the payment as a full-height
// sheet.
export function PhoneCart({ items, total, open, onOpenChange, children }: PhoneCartProps) {
  const { t, lang } = useT<SellKey>();
  return (
    <>
      <Box position="fixed" insetX="0" bottom="0" p="3" pb="calc(0.75rem + env(safe-area-inset-bottom))" bg="page" zIndex="sticky">
        <chakra.button
          type="button"
          w="full"
          display="flex"
          alignItems="center"
          gap="3"
          px="4"
          py="3"
          rounded="xl"
          bg="brand.solid"
          color="brand.contrast"
          boxShadow="lg"
          aria-label={t('sell.cartBar', { n: items, total: money(total, lang) })}
          onClick={() => onOpenChange(true)}
          data-testid="pos-cart-bar"
        >
          <chakra.span display="flex" alignItems="center" justifyContent="center" boxSize="8" rounded="full" bg="whiteAlpha.300" fontWeight="bold">
            {items}
          </chakra.span>
          <chakra.span display="flex" flexDirection="column" alignItems="start" lineHeight="1.2">
            <chakra.span textStyle="xs" opacity={0.85}>
              {t('sell.cart')}
            </chakra.span>
            <chakra.span fontWeight="bold" fontVariantNumeric="tabular-nums">
              {money(total, lang)}
            </chakra.span>
          </chakra.span>
          <chakra.span ms="auto" display="flex" alignItems="center" gap="1" fontWeight="bold">
            {t('sell.payNow')}
            <ChevronRightIcon size={18} />
          </chakra.span>
        </chakra.button>
      </Box>
      <Drawer.Root open={open} onOpenChange={({ open: o }) => onOpenChange(o)} placement="bottom" size="full">
        <Portal>
          <Drawer.Backdrop />
          <Drawer.Positioner>
            <Drawer.Content data-testid="pos-cart-sheet">
              <Flex align="center" px="4" h="12" borderBottomWidth="1px" borderColor="border" flexShrink={0}>
                <Drawer.Title asChild>
                  <Text fontWeight="bold">{t('sell.cart')}</Text>
                </Drawer.Title>
                <Drawer.CloseTrigger asChild position="static" ms="auto">
                  <CloseButton size="sm" aria-label={t('sell.close')} />
                </Drawer.CloseTrigger>
              </Flex>
              <Box flex="1" minH="0" display="flex" flexDirection="column">
                {children}
              </Box>
            </Drawer.Content>
          </Drawer.Positioner>
        </Portal>
      </Drawer.Root>
    </>
  );
}
