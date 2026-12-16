import { Field, Stack, Switch, Text, Textarea } from '@chakra-ui/react';
import { FormDialog, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import { money, type Sale, saleTotal } from '../selling';
import type { OrdersKey } from '../messages';

export interface RefundDialogProps {
  sale: Sale | null;
  onClose(): void;
  onRefund(sale: Sale, reason: string, restock: boolean): Promise<void>;
}

// RefundDialog refunds a finished sale (the red Refund in "..."): the reason,
// required, and whether the medicines go back into stock (on by default; off
// for damaged or opened packs).
export function RefundDialog({ sale, onClose, onRefund }: RefundDialogProps) {
  const { t, lang } = useT<OrdersKey>();
  const [error, setError] = useState('');
  const [restock, setRestock] = useState(true);
  return (
    <FormDialog
      open={sale !== null}
      onOpenChange={({ open }) => {
        if (!open) {
          setError('');
          setRestock(true);
          onClose();
        }
      }}
      title={sale ? t('ord.refundTitle', { no: sale.no }) : ''}
      description={sale ? t('ord.refundText', { total: money(saleTotal(sale), lang) }) : undefined}
      saveLabel={t('ord.refundSave')}
      data-testid="refund-dialog"
      onSubmit={async ({ data }) => {
        const reason = String(data.get('reason') ?? '').trim();
        if (!reason) {
          setError(t('ord.refundRequired'));
          return false;
        }
        if (sale) await onRefund(sale, reason, restock);
      }}
    >
      <Stack gap="4">
        <Field.Root required invalid={!!error}>
          <Field.Label>
            {t('ord.refundReason')}
            <Field.RequiredIndicator />
          </Field.Label>
          <Textarea name="reason" rows={3} placeholder={t('ord.refundPlaceholder')} onChange={() => setError('')} />
          <Field.ErrorText>{error}</Field.ErrorText>
        </Field.Root>
        <Switch.Root checked={restock} onCheckedChange={({ checked }) => setRestock(checked)} colorPalette="brand">
          <Switch.HiddenInput />
          <Switch.Control />
          <Switch.Label>
            <Text>{t('ord.restock')}</Text>
            <Text textStyle="xs" color="ink.muted" fontWeight="normal">
              {t('ord.restockHint')}
            </Text>
          </Switch.Label>
        </Switch.Root>
      </Stack>
    </FormDialog>
  );
}
