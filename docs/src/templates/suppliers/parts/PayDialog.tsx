import { Input, NativeSelect, SimpleGrid } from '@chakra-ui/react';
import { DatePicker, FormDialog, formatMoney, fromIsoDate, MoneyInput, notify, toDateValue, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import { payAccounts, type Supplier } from '../data';
import type { SupKey } from '../messages';
import { allocate, checkPay, leftOfChosen, type PayErrors, type PayForm, startPay, unpaidOf } from '../pay';
import type { SupplierStore } from '../useSuppliers';
import { BillPicker } from './BillPicker';
import { FormField } from './FormField';

export interface PayDialogProps {
  open: boolean;
  onOpenChange(details: { open: boolean }): void;
  s: Supplier;
  store: SupplierStore;
  // po is the bill the dialog starts on (a bill row's Pay); without it the
  // oldest unpaid bill.
  po?: string;
}

// PayDialog is "Pay bills" (guidelines section 6, "Creating things"): the
// supplier's unpaid bills to choose from (the oldest first, chosen at the
// start), the amount (no more than is left on them), the account it is paid
// from, the date and a note. Saving spreads the amount over the chosen bills,
// oldest due first, and marks them paid or part paid. The summary line by the
// buttons says how many bills and how much. The page gives it a new
// key each time it opens, so it starts afresh.
export function PayDialog({ open, onOpenChange, s, store, po }: PayDialogProps) {
  const { t, n, lang } = useT<SupKey>();
  const unpaid = unpaidOf(store.bills, s.code);
  const [form, setForm] = useState<PayForm>(() => startPay(store.bills, s.code, store.today, payAccounts[0].id, po));
  const [errors, setErrors] = useState<PayErrors>({});
  const set = (patch: Partial<PayForm>) => setForm((f) => ({ ...f, ...patch }));
  const money = (n: number) => formatMoney(n, lang);
  const left = leftOfChosen(store.bills, form.bills);

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t('sup.pay.title')}
      description={t('sup.pay.description', { name: s.name })}
      saveLabel={t('sup.pay.save')}
      summary={{ label: n('sup.pay.summary', form.bills.length), value: money(form.amount ?? 0) }}
      onSubmit={async () => {
        const found = checkPay(form, store.bills, money);
        setErrors(found);
        if (Object.keys(found).length > 0) return false;
        await store.pay(allocate(store.bills, form.bills, form.amount!), form.account!, form.day!);
        const account = payAccounts.find((a) => a.id === form.account)?.name ?? '';
        notify(t('sup.pay.done', { amount: money(form.amount!), name: s.name, account }), 'success');
      }}
      data-testid="pay-dialog"
    >
      <FormField label={t('sup.pay.bills')} required error={errors.bills}>
        <BillPicker
          bills={unpaid}
          value={form.bills}
          today={store.today}
          // Choosing bills fills in what is left on them.
          onChange={(bills) => set({ bills, amount: leftOfChosen(store.bills, bills) || null })}
        />
      </FormField>
      <FormField
        label={t('sup.pay.amount')}
        required
        hint={form.bills.length > 0 ? t('sup.pay.amountHint', { left: money(left) }) : undefined}
        error={errors.amount}
      >
        <MoneyInput
          size="lg"
          value={form.amount}
          onValueChange={({ value }) => set({ amount: value })}
          css={{ fontSize: 'xl', fontWeight: 'semibold' }}
          data-testid="pay-amount"
        />
      </FormField>
      <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
        <FormField label={t('sup.pay.account')} required error={errors.account}>
          <NativeSelect.Root>
            <NativeSelect.Field
              value={form.account ?? ''}
              onChange={(e) => set({ account: e.target.value || null })}
              placeholder={t('sup.pay.pickAccount')}
              data-testid="pay-account"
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
        <FormField label={t('sup.pay.day')} required error={errors.day}>
          <DatePicker
            value={form.day ? toDateValue(form.day) : null}
            onValueChange={({ iso }) => set({ day: iso ? fromIsoDate(iso) : null })}
            max={toDateValue(store.today)}
            label={t('sup.pay.day')}
          />
        </FormField>
      </SimpleGrid>
      <FormField label={t('sup.pay.note')}>
        <Input value={form.note} onChange={(e) => set({ note: e.target.value })} placeholder={t('sup.pay.notePlaceholder')} />
      </FormField>
    </FormDialog>
  );
}
