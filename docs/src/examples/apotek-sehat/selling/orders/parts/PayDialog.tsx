import { Field } from '@chakra-ui/react';
import { FormDialog, MoneyInput, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import { money, owed, type Sale } from '../selling';
import type { OrdersKey } from '../messages';

export interface PayDialogProps {
  sale: Sale | null;
  onClose(): void;
  onPay(sale: Sale, amount: number): Promise<void>;
}

// PayDialog records a payment on a credit sale (Unpaid): the amount, the
// rest of the bill by default, at most what is still owed.
export function PayDialog({ sale, onClose, onPay }: PayDialogProps) {
  const { t, lang } = useT<OrdersKey>();
  const left = sale ? owed(sale) : 0;
  const [amount, setAmount] = useState<number | null>(null);
  const [error, setError] = useState('');
  const value = amount ?? left;
  return (
    <FormDialog
      open={sale !== null}
      onOpenChange={({ open }) => {
        if (!open) {
          setAmount(null);
          setError('');
          onClose();
        }
      }}
      title={sale ? t('ord.payTitle', { no: sale.no }) : ''}
      description={t('ord.payText', { owed: money(left, lang) })}
      saveLabel={t('ord.save')}
      data-testid="pay-dialog"
      onSubmit={async () => {
        if (!(value >= 1 && value <= left)) {
          setError(t('ord.payError', { max: money(left, lang) }));
          return false;
        }
        if (sale) await onPay(sale, value);
      }}
    >
      <Field.Root required invalid={!!error}>
        <Field.Label>
          {t('ord.payAmount')}
          <Field.RequiredIndicator />
        </Field.Label>
        <MoneyInput
          value={value}
          onValueChange={({ value: v }) => {
            setAmount(v ?? 0);
            setError('');
          }}
          name="amount"
        />
        <Field.ErrorText>{error}</Field.ErrorText>
      </Field.Root>
    </FormDialog>
  );
}
