import { Input, NativeSelect, SimpleGrid } from '@chakra-ui/react';
import { DatePicker, FormDialog, formatMoney, fromIsoDate, MoneyInput, notify, toDateValue, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import { type Customer, payAccounts } from '../data';
import type { CustKey } from '../messages';
import { allocate, checkReceive, leftOfChosen, openOf, type ReceiveErrors, type ReceiveForm, startReceive } from '../receive';
import type { CustomerStore } from '../useCustomers';
import { FormField } from './FormField';
import { ReceiptPicker } from './ReceiptPicker';

export interface ReceiveDialogProps {
  open: boolean;
  onOpenChange(details: { open: boolean }): void;
  c: Customer;
  store: CustomerStore;
  // no is the purchase the dialog starts on (a row's Receive).
  no?: string;
}

// ReceiveDialog is "Receive payment" (guidelines section 6, "Creating
// things"), the mirror of the supplier's Pay bills: the purchases on credit
// to choose from, the amount (no more than is left on them), the account the
// money goes into, the date and a note. Saving spreads the amount over the
// chosen purchases, oldest due first. The page gives it a new key each time
// it opens, so it starts afresh.
export function ReceiveDialog({ open, onOpenChange, c, store, no }: ReceiveDialogProps) {
  const { t, lang } = useT<CustKey>();
  const owed = openOf(store.receivables, c.id);
  const [form, setForm] = useState<ReceiveForm>(() => startReceive(store.receivables, c.id, store.today, payAccounts[0].id, no));
  const [errors, setErrors] = useState<ReceiveErrors>({});
  const set = (patch: Partial<ReceiveForm>) => setForm((f) => ({ ...f, ...patch }));
  const money = (n: number) => formatMoney(n, lang);
  const left = leftOfChosen(store.receivables, form.receipts);

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t('cust.rcv.title')}
      description={t('cust.rcv.description', { name: c.name })}
      saveLabel={t('cust.rcv.save')}
      onSubmit={async () => {
        const found = checkReceive(form, store.receivables, money);
        setErrors(found);
        if (Object.keys(found).length > 0) return false;
        await store.receive(allocate(store.receivables, form.receipts, form.amount!));
        const account = payAccounts.find((a) => a.id === form.account)?.name ?? '';
        notify(t('cust.rcv.done', { amount: money(form.amount!), name: c.name, account }), 'success');
      }}
      data-testid="receive-dialog"
    >
      <FormField label={t('cust.rcv.receipts')} required error={errors.receipts}>
        <ReceiptPicker
          open={owed}
          value={form.receipts}
          today={store.today}
          // Choosing purchases fills in what is left on them.
          onChange={(receipts) => set({ receipts, amount: leftOfChosen(store.receivables, receipts) || null })}
        />
      </FormField>
      <FormField
        label={t('cust.rcv.amount')}
        required
        hint={form.receipts.length > 0 ? t('cust.rcv.amountHint', { left: money(left) }) : undefined}
        error={errors.amount}
      >
        <MoneyInput
          size="lg"
          value={form.amount}
          onValueChange={({ value }) => set({ amount: value })}
          css={{ fontSize: 'xl', fontWeight: 'semibold' }}
          data-testid="receive-amount"
        />
      </FormField>
      <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
        <FormField label={t('cust.rcv.account')} required error={errors.account}>
          <NativeSelect.Root>
            <NativeSelect.Field
              value={form.account ?? ''}
              onChange={(e) => set({ account: e.target.value || null })}
              placeholder={t('cust.rcv.pickAccount')}
            >
              {payAccounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </NativeSelect.Field>
            <NativeSelect.Indicator />
          </NativeSelect.Root>
        </FormField>
        <FormField label={t('cust.rcv.day')} required error={errors.day}>
          <DatePicker
            value={form.day ? toDateValue(form.day) : null}
            onValueChange={({ iso }) => set({ day: iso ? fromIsoDate(iso) : null })}
            max={toDateValue(store.today)}
            label={t('cust.rcv.day')}
          />
        </FormField>
      </SimpleGrid>
      <FormField label={t('cust.rcv.note')}>
        <Input value={form.note} onChange={(e) => set({ note: e.target.value })} placeholder={t('cust.rcv.notePlaceholder')} />
      </FormField>
    </FormDialog>
  );
}
