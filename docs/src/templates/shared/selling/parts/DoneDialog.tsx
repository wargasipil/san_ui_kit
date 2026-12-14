import { Button, chakra, Dialog, Flex, HStack, Kbd, Portal, Stack, Text } from '@chakra-ui/react';
import { formatShortDate, formatHm, notify, useT } from '@wargasipil/san-ui-kit';
import { CheckIcon, PlusIcon, PrinterIcon, SendIcon } from 'lucide-react';
import { useRef } from 'react';
import { customerOf } from '../data';
import { changeOf, owed, type Sale, saleTotal } from '../sales';
import type { SellKey } from '../textsEn';
import { money, payText } from '../words';

// The key that starts the next sale, as printed on the keyboard.
const enterKey = 'Enter';

export interface DoneDialogProps {
  sale: Sale | null;
  onNext(): void;
}

// DoneDialog is the result window after Finish (F8): the sale's number,
// customer and time, the total, what was paid and the change big in green,
// then Print receipt, Send receipt on WhatsApp and the solid New sale, which
// Enter presses (it has the focus).
export function DoneDialog({ sale, onNext }: DoneDialogProps) {
  const { t, lang } = useT<SellKey>();
  const nextRef = useRef<HTMLButtonElement>(null);
  const who = customerOf(sale?.customer);
  const total = sale ? saleTotal(sale) : 0;
  const stats = sale
    ? [
        { id: 'total', label: t('sell.done.total'), value: money(total, lang) },
        sale.pay === 'credit'
          ? { id: 'paid', label: t('sell.done.owed', { date: sale.due ? formatShortDate(sale.due, lang) : '' }), value: money(owed(sale), lang) }
          : {
              id: 'paid',
              label: sale.pay === 'cash' ? t('sell.done.paidCash') : t('sell.done.paidOther', { method: payText(t, sale.pay) }),
              value: money(sale.paid, lang),
            },
      ]
    : [];
  const sendWa = () => {
    if (!sale) return;
    if (who?.phone) notify(t('sell.waSent', { no: sale.no, phone: who.phone }), 'success');
    else notify(t('sell.waNoPhone'), 'warning', t('sell.waNoPhoneHint'));
  };
  return (
    <Dialog.Root open={sale !== null} onOpenChange={({ open }) => !open && onNext()} placement="center" size="lg" initialFocusEl={() => nextRef.current}>
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content data-testid="pos-done">
            <Dialog.Body py="8" textAlign="center">
              {sale && (
                <Stack gap="5" align="center">
                  <chakra.span display="flex" alignItems="center" justifyContent="center" boxSize="16" rounded="full" bg="green.subtle" color="green.fg">
                    <CheckIcon size={30} />
                  </chakra.span>
                  <Stack gap="1">
                    <Dialog.Title textStyle="xl">{t('sell.done.title')}</Dialog.Title>
                    <Text textStyle="sm" color="ink.muted">
                      {[sale.no, who?.name ?? t('sell.walkIn'), `${formatShortDate(sale.date, lang)} ${formatHm(sale.time)}`].join(' · ')}
                    </Text>
                  </Stack>
                  <Flex gap={{ base: '5', md: '10' }} justify="center" align="end" wrap="wrap">
                    {stats.map((s) => (
                      <Stack key={s.id} gap="0.5">
                        <Text textStyle="xs" color="ink.muted">
                          {s.label}
                        </Text>
                        <Text textStyle="2xl" fontWeight="bold" fontVariantNumeric="tabular-nums">
                          {s.value}
                        </Text>
                      </Stack>
                    ))}
                    {sale.pay === 'cash' && (
                      <Stack gap="0.5">
                        <Text textStyle="xs" color="ink.muted">
                          {t('sell.changeDue')}
                        </Text>
                        <Text textStyle="4xl" fontWeight="bold" color="green.fg" fontVariantNumeric="tabular-nums" data-testid="pos-done-change">
                          {money(changeOf(sale), lang)}
                        </Text>
                      </Stack>
                    )}
                  </Flex>
                  <HStack gap="2" wrap="wrap" justify="center">
                    <Button variant="outline" onClick={() => notify(t('sell.printed', { no: sale.no }), 'success')} data-testid="pos-print">
                      <PrinterIcon />
                      {t('sell.done.print')}
                    </Button>
                    <Button variant="outline" onClick={sendWa} data-testid="pos-wa">
                      <SendIcon />
                      {t('sell.done.wa')}
                    </Button>
                    <Button colorPalette="brand" ref={nextRef} onClick={onNext} data-testid="pos-next">
                      <PlusIcon />
                      {t('sell.done.next')}
                      <Kbd size="sm" variant="plain" color="brand.contrast" opacity={0.8}>
                        {enterKey}
                      </Kbd>
                    </Button>
                  </HStack>
                  <Text textStyle="xs" color="ink.muted">
                    {t('sell.done.note')}
                  </Text>
                </Stack>
              )}
            </Dialog.Body>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
