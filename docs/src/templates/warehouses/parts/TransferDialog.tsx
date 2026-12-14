import { chakra, Field, Grid, IconButton } from '@chakra-ui/react';
import { FormDialog, notify, useT } from '@wargasipil/san-ui-kit';
import { ArrowLeftRightIcon } from 'lucide-react';
import { useState } from 'react';
import { addLine, changeFrom, removeLine, setQty } from '../lines';
import type { WhKey } from '../messages';
import { checkTransfer, hasErrors, type TransferErrors, type TransferForm } from '../transfer';
import type { WarehouseStore } from '../useWarehouses';
import { MedicineSearch } from './MedicineSearch';
import { TransferLines } from './TransferLines';
import { WarehouseSelect } from './WarehouseSelect';

export interface TransferDialogProps {
  open: boolean;
  onOpenChange(details: { open: boolean }): void;
  store: WarehouseStore;
  // from is the warehouse the dialog starts from (the row's or the page's).
  from?: string;
}

// TransferDialog is "Move stock" (guidelines section 6, "Creating things"):
// a dialog, full screen on phones. From -> To (two different warehouses),
// search or scan to add medicines, each line with the source's stock and
// its quantity, and a note that the batches are picked first expiry, first
// out. It ends with the summary line (how many medicines), Cancel, "Save as
// request" (the other warehouse confirms it later; nothing moves yet) and
// the solid "Move N medicines"; on phones the summary and the two buttons
// stick to the bottom and the back arrow cancels.
// The page gives it a new key each time it opens, so it starts empty.
export function TransferDialog({ open, onOpenChange, store, from }: TransferDialogProps) {
  const { t, n } = useT<WhKey>();
  const main = store.warehouses.find((w) => w.main);
  const [form, setForm] = useState<TransferForm>(() => ({
    from: from ?? null,
    to: from && main && main.id !== from ? main.id : null,
    lines: [],
  }));
  const [errors, setErrors] = useState<TransferErrors>({});
  const nameOf = (id: string | null) => store.byId(id)?.name ?? '';
  const kindsOf = (id: string) => store.stocks[id]?.length ?? 0;
  const items = form.from ? (store.stocks[form.from] ?? []) : null;

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t('wh.form.moveTitle')}
      size="lg"
      saveLabel={form.lines.length > 0 ? n('wh.form.save', form.lines.length) : t('wh.form.saveNone')}
      secondaryAction={{ value: 'request', label: t('wh.form.request') }}
      summary={{ label: t('wh.form.total'), value: n('wh.form.totalValue', form.lines.length) }}
      onSubmit={async ({ action }) => {
        const found = checkTransfer(form, store.stocks);
        setErrors(found);
        if (hasErrors(found)) return false;
        const made = await store.move(form, action === 'request' ? 'request' : 'now');
        if (made.status === 'requested') notify(t('wh.requested', { no: made.no, name: nameOf(made.from) }), 'success');
        else notify(n('wh.moved', made.lines.length, { name: nameOf(made.to) }), 'success');
      }}
      data-testid="transfer-dialog"
    >
      <Grid templateColumns={{ base: '1fr', md: 'minmax(0, 1fr) auto minmax(0, 1fr)' }} gap="3" alignItems="start">
        <Field.Root required invalid={errors.from !== undefined}>
          <Field.Label>
            {t('wh.form.from')}
            <Field.RequiredIndicator />
          </Field.Label>
          <WarehouseSelect
            warehouses={store.warehouses}
            value={form.from}
            onChange={(id) => setForm((f) => changeFrom(f, id))}
            kindsOf={kindsOf}
            testId="from"
          />
          <Field.ErrorText>{errors.from ? t(errors.from.key as WhKey) : null}</Field.ErrorText>
        </Field.Root>
        <IconButton
          mt={{ base: '-1', md: '7' }}
          justifySelf={{ base: 'start', md: 'center' }}
          size="sm"
          variant="ghost"
          color="brand.fg"
          aria-label={t('wh.form.swap')}
          onClick={() => setForm((f) => ({ ...f, from: f.to, to: f.from }))}
        >
          <ArrowLeftRightIcon />
        </IconButton>
        <Field.Root required invalid={errors.to !== undefined}>
          <Field.Label>
            {t('wh.form.to')}
            <Field.RequiredIndicator />
          </Field.Label>
          <WarehouseSelect
            warehouses={store.warehouses}
            value={form.to}
            onChange={(id) => setForm((f) => ({ ...f, to: id }))}
            kindsOf={kindsOf}
            testId="to"
          />
          <Field.ErrorText>{errors.to ? t(errors.to.key as WhKey) : null}</Field.ErrorText>
        </Field.Root>
      </Grid>
      <Field.Root invalid={errors.lines !== undefined}>
        <MedicineSearch
          items={items}
          taken={form.lines.map((l) => l.sku)}
          onAdd={(sku) => setForm((f) => addLine(f, sku))}
        />
        <Field.ErrorText>{errors.lines ? t(errors.lines.key as WhKey) : null}</Field.ErrorText>
      </Field.Root>
      <TransferLines
        lines={form.lines}
        stocks={store.stocks}
        from={form.from}
        fromName={nameOf(form.from)}
        errors={errors.line}
        onQty={(sku, qty) => setForm((f) => setQty(f, sku, qty))}
        onRemove={(sku) => setForm((f) => removeLine(f, sku))}
      />
      <chakra.p m="0" textStyle="xs" color="ink.muted">
        {t('wh.form.fefo')}
      </chakra.p>
    </FormDialog>
  );
}
