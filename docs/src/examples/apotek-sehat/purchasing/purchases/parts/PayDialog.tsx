import { Field, NativeSelect } from '@chakra-ui/react';
import { DatePicker, FormDialog, fromIsoDate, MoneyInput, toDateValue, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import { type BuyOrder, owedOf } from '../buying';
import { accounts } from '../data';
import type { PoKey } from '../messages';
import { checkPay, type PayError, type PayForm, startPayForm } from '../pay';
import { money } from '../words';

export interface PayDialogProps {
  o: BuyOrder;
  open: boolean;
  onOpenChange(details: { open: boolean }): void;
  onPay(form: PayForm): Promise<void>;
}

// PayDialog records a payment on a PO: the amount (what is owed by
// default, at most that), the account it is paid from and the day. The
// page gives it a new key each time it opens.
export function PayDialog({ o, open, onOpenChange, onPay }: PayDialogProps) {
  const { t, lang } = useT<PoKey>();
  const [form, setForm] = useState<PayForm>(() => startPayForm(o));
  const [error, setError] = useState<PayError | null>(null);
  const owed = owedOf(o);
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      size="sm"
      title={t('po.payTitle', { no: o.no })}
      description={t('po.payText', { owed: money(owed, lang) })}
      saveLabel={t('po.paySave')}
      onSubmit={async () => {
        const e = checkPay(form, o);
        setError(e);
        if (e) return false;
        await onPay(form);
      }}
      data-testid="pay-dialog"
    >
      <Field.Root required invalid={error !== null}>
        <Field.Label>
          {t('po.payAmount')}
          <Field.RequiredIndicator />
        </Field.Label>
        <MoneyInput
          value={form.amount}
          onValueChange={({ value }) => {
            setForm((f) => ({ ...f, amount: value }));
            setError(null);
          }}
          data-testid="pay-amount"
        />
        <Field.ErrorText>{error === 'over' ? t('po.payOver', { max: money(owed, lang) }) : t('po.payError')}</Field.ErrorText>
      </Field.Root>
      <Field.Root>
        <Field.Label>{t('po.payAccount')}</Field.Label>
        <NativeSelect.Root>
          <NativeSelect.Field
            value={form.account}
            onChange={(e) => setForm((f) => ({ ...f, account: e.target.value }))}
            data-testid="pay-account"
          >
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </NativeSelect.Field>
          <NativeSelect.Indicator />
        </NativeSelect.Root>
      </Field.Root>
      <Field.Root>
        <Field.Label>{t('po.payDay')}</Field.Label>
        <DatePicker
          value={toDateValue(form.day)}
          onValueChange={({ iso }) => {
            const d = iso ? fromIsoDate(iso) : null;
            if (d) setForm((f) => ({ ...f, day: d }));
          }}
          label={t('po.payDay')}
        />
      </Field.Root>
    </FormDialog>
  );
}
