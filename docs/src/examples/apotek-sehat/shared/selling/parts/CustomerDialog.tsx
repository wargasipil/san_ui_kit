import { Button, CloseButton, Dialog, Portal, Stack, Text } from '@chakra-ui/react';
import { SearchInput, useT } from '@wargasipil/san-ui-kit';
import { UserIcon } from 'lucide-react';
import { useState } from 'react';
import { customers } from '../data';
import type { SellKey } from '../textsEn';
import { allergyText } from '../words';

export interface CustomerDialogProps {
  open: boolean;
  onClose(): void;
  onPick(id: string | null): void;
}

// CustomerDialog picks who buys (F4): a search by name or phone over the
// shop's customers, each with their allergy, or "No customer (walk-in)".
export function CustomerDialog({ open, onClose, onPick }: CustomerDialogProps) {
  const { t } = useT<SellKey>();
  const [q, setQ] = useState('');
  const query = q.trim().toLowerCase();
  const found = customers.filter((c) => !query || c.name.toLowerCase().includes(query) || c.phone.replace(/\s/g, '').includes(query.replace(/\s/g, '')));
  const pick = (id: string | null) => {
    onPick(id);
    setQ('');
    onClose();
  };
  return (
    <Dialog.Root open={open} onOpenChange={({ open: o }) => !o && onClose()} placement="center">
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content data-testid="pos-customer-dialog">
            <Dialog.Header>
              <Dialog.Title>{t('sell.pickCustomer')}</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <SearchInput value={q} onValueChange={({ value }) => setQ(value)} placeholder={t('sell.pickSearch')} autoFocus />
              <Stack gap="1" mt="3">
                <Button variant="ghost" justifyContent="start" onClick={() => pick(null)} data-testid="pick-none">
                  <UserIcon />
                  {t('sell.pickNone')}
                </Button>
                {found.map((c) => (
                  <Button key={c.id} variant="ghost" justifyContent="start" h="auto" py="2" onClick={() => pick(c.id)} data-testid={`pick-${c.id}`}>
                    <Stack gap="0" align="start" textAlign="start">
                      <Text fontWeight="semibold">{c.name}</Text>
                      <Text textStyle="xs" color={c.allergy ? 'red.fg' : 'ink.muted'} fontWeight="normal">
                        {[c.phone, c.allergy && allergyText(t, c.allergy)].filter(Boolean).join(' · ')}
                      </Text>
                    </Stack>
                  </Button>
                ))}
                {found.length === 0 && (
                  <Text color="ink.muted" textStyle="sm" py="2">
                    {t('sell.pickEmpty')}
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
