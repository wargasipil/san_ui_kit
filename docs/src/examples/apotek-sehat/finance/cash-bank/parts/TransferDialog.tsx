import { chakra, Flex, IconButton, Input, SimpleGrid } from '@chakra-ui/react';
import { DateTimePicker, FormDialog, formatMoney, MoneyInput, notify, useT } from '@wargasipil/san-ui-kit';
import { ArrowDownUpIcon, ArrowLeftRightIcon } from 'lucide-react';
import { useState } from 'react';
import { accountsFor, balancesAfter, checkTransfer, type TransferErrors, type TransferForm, transferTxns } from '../forms';
import type { CashKey } from '../messages';
import type { CashStore } from '../useCashBank';
import { AccountSelect } from './AccountSelect';
import { FormField } from './FormField';

export interface TransferDialogProps {
  open: boolean;
  onOpenChange(details: { open: boolean }): void;
  store: CashStore;
  // from is the account the dialog starts from (the row's or the page's).
  from?: string;
}

// TransferDialog is "Move money" (guidelines section 6, "Creating things"): a
// small form in a dialog, full screen on phones. From, a swap button, To
// (each with its balance), the amount, both balances after the move, an
// optional transfer fee, the date and a note. The checks answer next to
// their field: two different accounts, an amount above 0 and within the
// balance, fee included. The page gives it a new key each time it opens, so
// it starts empty.
export function TransferDialog({ open, onOpenChange, store, from }: TransferDialogProps) {
  const { t, lang } = useT<CashKey>();
  const accounts = accountsFor(store.accounts);
  const [form, setForm] = useState<TransferForm>(() => ({
    from: from ?? null,
    to: null,
    amount: null,
    fee: null,
    when: new Date(`${store.nowAt}:00`),
    note: '',
  }));
  const [errors, setErrors] = useState<TransferErrors>({});
  const set = (patch: Partial<TransferForm>) => setForm((f) => ({ ...f, ...patch }));
  const money = (n: number) => formatMoney(n, lang);
  const after = balancesAfter(form, store.balance);
  const nameOf = (id: string | null) => accounts.find((a) => a.id === id)?.name ?? '';

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t('cash.form.moveTitle')}
      description={t('cash.form.moveDescription')}
      saveLabel={t('cash.form.moveSave')}
      onSubmit={async () => {
        const found = checkTransfer(form, store.balance, money);
        setErrors(found);
        if (Object.keys(found).length > 0) return false;
        await store.add(transferTxns(form));
        notify(t('cash.toast.moved', { amount: money(form.amount!), from: nameOf(form.from), to: nameOf(form.to) }), 'success');
      }}
      data-testid="transfer-dialog"
    >
      <FormField label={t('cash.form.from')} required error={errors.from}>
        <AccountSelect accounts={accounts} value={form.from} onChange={(id) => set({ from: id })} balance={store.balance} testId="from" />
      </FormField>
      <IconButton
        alignSelf="flex-start"
        size="sm"
        variant="outline"
        color="brand.fg"
        aria-label={t('cash.form.swap')}
        onClick={() => set({ from: form.to, to: form.from })}
        my="-1"
      >
        <ArrowDownUpIcon />
      </IconButton>
      <FormField label={t('cash.form.to')} required error={errors.to}>
        <AccountSelect accounts={accounts} value={form.to} onChange={(id) => set({ to: id })} balance={store.balance} testId="to" />
      </FormField>
      <FormField label={t('cash.form.amount')} required error={errors.amount}>
        <MoneyInput
          size="lg"
          value={form.amount}
          onValueChange={({ value }) => set({ amount: value })}
          css={{ fontSize: 'xl', fontWeight: 'semibold' }}
          data-testid="transfer-amount"
        />
      </FormField>
      {(after.from !== null || after.to !== null) && (
        <Flex
          gap="2"
          px="3"
          py="2"
          rounded="md"
          bg="bg.muted"
          textStyle="xs"
          color="ink.muted"
          justify="space-between"
          wrap="wrap"
          fontVariantNumeric="tabular-nums"
          data-testid="balances-after"
        >
          {after.from !== null && (
            <chakra.span>
              {t('cash.form.after', { name: nameOf(form.from) })}{' '}
              <chakra.strong color={after.from < 0 ? 'red.fg' : 'ink'}>{money(after.from)}</chakra.strong>
            </chakra.span>
          )}
          {after.to !== null && (
            <chakra.span>
              <ArrowLeftRightIcon size={12} aria-hidden style={{ display: 'inline', marginRight: 6 }} />
              {t('cash.form.after', { name: nameOf(form.to) })} <chakra.strong color="ink">{money(after.to)}</chakra.strong>
            </chakra.span>
          )}
        </Flex>
      )}
      <SimpleGrid gridTemplateColumns={{ base: '1fr', md: '2fr 3fr' }} gap="4">
        <FormField label={t('cash.form.fee')} optional>
          <MoneyInput value={form.fee} onValueChange={({ value }) => set({ fee: value })} data-testid="transfer-fee" />
        </FormField>
        <FormField label={t('cash.form.when')} required error={errors.when}>
          <DateTimePicker value={form.when} onValueChange={({ value }) => set({ when: value })} label={t('cash.form.when')} />
        </FormField>
      </SimpleGrid>
      <FormField label={t('cash.form.note')}>
        <Input value={form.note} onChange={(e) => set({ note: e.target.value })} placeholder={t('cash.form.notePlaceholder')} />
      </FormField>
    </FormDialog>
  );
}
