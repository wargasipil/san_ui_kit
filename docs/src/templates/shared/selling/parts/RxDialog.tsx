import { Button, CloseButton, Dialog, Portal, Stack, Text } from '@chakra-ui/react';
import { formatShortDate, useT } from '@wargasipil/san-ui-kit';
import { FileTextIcon } from 'lucide-react';
import { customerOf, medicineOf } from '../data';
import { remaining, type Rx } from '../prescriptions';
import type { SellKey } from '../textsEn';

export interface RxDialogProps {
  open: boolean;
  // list are the active prescriptions to choose from (the customer's own
  // when a customer is picked).
  list: readonly Rx[];
  customer: string | null;
  onClose(): void;
  onPick(no: string): void;
}

// RxDialog attaches a prescription to the sale (F5): the active
// prescriptions, each with its doctor, date and what is left to give.
export function RxDialog({ open, list, customer, onClose, onPick }: RxDialogProps) {
  const { t, lang } = useT<SellKey>();
  const who = customerOf(customer);
  return (
    <Dialog.Root open={open} onOpenChange={({ open: o }) => !o && onClose()} placement="center">
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content data-testid="pos-rx-dialog">
            <Dialog.Header>
              <Dialog.Title>{t('sell.pickRx')}</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <Text textStyle="sm" color="ink.muted" mb="3">
                {who ? t('sell.pickRxFor', { name: who.name }) : t('sell.pickRxAll')}
              </Text>
              <Stack gap="1">
                {list.slice(0, 8).map((r) => {
                  const left = remaining(r);
                  return (
                    <Button
                      key={r.no}
                      variant="ghost"
                      justifyContent="start"
                      h="auto"
                      py="2"
                      onClick={() => {
                        onPick(r.no);
                        onClose();
                      }}
                      data-testid={`pick-rx-${r.no}`}
                    >
                      <FileTextIcon />
                      <Stack gap="0" align="start" textAlign="start" minW="0">
                        <Text fontWeight="semibold">
                          {r.no} · {customerOf(r.patient)?.name}
                        </Text>
                        <Text textStyle="xs" color="ink.muted" fontWeight="normal" truncate>
                          {t('sell.pickRxLine', { doctor: r.doctor, date: formatShortDate(r.issued, lang), n: left.length })}
                          {' · '}
                          {left.map((l) => medicineOf(l.sku).name).join(', ')}
                        </Text>
                      </Stack>
                    </Button>
                  );
                })}
                {list.length === 0 && (
                  <Text color="ink.muted" textStyle="sm" py="2">
                    {t('sell.pickRxEmpty')}
                  </Text>
                )}
              </Stack>
            </Dialog.Body>
            <Dialog.CloseTrigger asChild>
              <CloseButton size="sm" aria-label={t('sell.close')} />
            </Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
