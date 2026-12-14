import { Input, NativeSelect, SimpleGrid } from '@chakra-ui/react';
import { DatePicker, FormDialog, formatMoney, fromIsoDate, MoneyInput, notify, toDateValue, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import { timeOf } from '../ledger';
import { accountsFor, categories, checkRecord, type Direction, type RecordErrors, type RecordForm, recordTxn } from '../forms';
import type { CashKey } from '../messages';
import type { CashStore } from '../useCashBank';
import { AccountSelect } from './AccountSelect';
import { FormField } from './FormField';
import { ProofField } from './ProofField';
import { SegmentSwitch } from './SegmentSwitch';

export interface RecordDialogProps {
  open: boolean;
  onOpenChange(details: { open: boolean }): void;
  store: CashStore;
  // account is the account the dialog starts on (the detail page's).
  account?: string;
}

// RecordDialog is "Record transaction": money in or out that is not a sale
// or a purchase (guidelines section 6, "Creating things"). In / Out, the
// account and the amount, a category (required; its list follows In or
// Out), the date, a description and an optional receipt. The page gives it
// a new key each time it opens, so it starts empty.
export function RecordDialog({ open, onOpenChange, store, account }: RecordDialogProps) {
  const { t, lang } = useT<CashKey>();
  const accounts = accountsFor(store.accounts);
  const [form, setForm] = useState<RecordForm>(() => ({
    direction: 'out',
    account: account ?? null,
    amount: null,
    category: '',
    day: store.today,
    note: '',
    proof: null,
  }));
  const [errors, setErrors] = useState<RecordErrors>({});
  const set = (patch: Partial<RecordForm>) => setForm((f) => ({ ...f, ...patch }));

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t('cash.form.recordTitle')}
      description={t('cash.form.recordDescription')}
      saveLabel={t('cash.form.save')}
      onSubmit={async () => {
        const found = checkRecord(form);
        setErrors(found);
        if (Object.keys(found).length > 0) return false;
        await store.add([recordTxn(form, timeOf(store.nowAt))]);
        const name = accounts.find((a) => a.id === form.account)?.name ?? '';
        const signed = form.direction === 'in' ? form.amount! : -form.amount!;
        notify(t('cash.toast.recorded', { amount: formatMoney(signed, lang, { sign: true }), name }), 'success');
      }}
      data-testid="record-dialog"
    >
      <SegmentSwitch<Direction>
        label={t('cash.form.direction')}
        value={form.direction}
        onChange={(direction) => set({ direction, category: '' })}
        options={[
          { value: 'in', label: t('cash.form.in'), tone: 'green' },
          { value: 'out', label: t('cash.form.out'), tone: 'red' },
        ]}
        size="md"
        full
        testId="record-direction"
      />
      <FormField label={t('cash.form.account')} required error={errors.account}>
        <AccountSelect
          accounts={accounts}
          value={form.account}
          onChange={(id) => set({ account: id })}
          balance={store.balance}
          testId="record-account"
        />
      </FormField>
      <FormField label={t('cash.form.amount')} required error={errors.amount}>
        <MoneyInput
          size="lg"
          value={form.amount}
          onValueChange={({ value }) => set({ amount: value })}
          css={{ fontSize: 'xl', fontWeight: 'semibold' }}
          data-testid="record-amount"
        />
      </FormField>
      <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
        <FormField label={t('cash.form.category')} required error={errors.category}>
          <NativeSelect.Root>
            <NativeSelect.Field
              value={form.category}
              onChange={(e) => set({ category: e.target.value })}
              placeholder={t('cash.form.pickCategory')}
              data-testid="record-category"
            >
              {categories[form.direction].map((c) => (
                <option key={c} value={c}>
                  {t(`cash.cat.${c}` as CashKey)}
                </option>
              ))}
            </NativeSelect.Field>
            <NativeSelect.Indicator />
          </NativeSelect.Root>
        </FormField>
        <FormField label={t('cash.form.day')} required error={errors.day}>
          <DatePicker
            value={form.day ? toDateValue(form.day) : null}
            onValueChange={({ iso }) => set({ day: iso ? fromIsoDate(iso) : null })}
            max={toDateValue(store.today)}
            label={t('cash.form.day')}
          />
        </FormField>
      </SimpleGrid>
      <FormField label={t('cash.form.description')}>
        <Input value={form.note} onChange={(e) => set({ note: e.target.value })} placeholder={t('cash.form.descriptionPlaceholder')} />
      </FormField>
      <FormField label={t('cash.form.proof')} optional>
        <ProofField value={form.proof} onChange={(proof) => set({ proof })} />
      </FormField>
    </FormDialog>
  );
}
