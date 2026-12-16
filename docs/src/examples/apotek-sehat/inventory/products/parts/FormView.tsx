import { AppShell, confirm, FormPage, notify, PageHeader, useT } from '@wargasipil/san-ui-kit';
import { type MouseEvent, useMemo, useState } from 'react';
import { checkForm } from '../checks';
import type { Product } from '../data';
import { emptyForm, formOf, type ProductForm, sameForm } from '../form';
import type { ProdKey } from '../messages';
import type { ProductStore } from '../useProducts';
import { InfoSection } from './InfoSection';
import { LabelSection } from './LabelSection';
import { MakersSection } from './MakersSection';
import { StockSection } from './StockSection';
import { UnitsSection } from './UnitsSection';

export interface FormViewProps {
  store: ProductStore;
  // editing is the medicine being changed; without it the page adds one.
  editing?: Product;
  // onDone goes back to the list after Save, with the saved medicine.
  onDone(saved: Product): void;
  onCancel(): void;
}

// FormView is the add / edit medicine page (guidelines section 6, "Creating
// things", rule 5), built by FormPage: the back link and title, the section
// list on the left, the five section cards (the edit page leaves out the
// opening stock), and the save bar. Save checks the whole form first (the
// answers then follow every change); with errors the page goes to the first
// section that has some. Cancel, the back link and the phone's back arrow
// ask first when something changed.
export function FormView({ store, editing, onDone, onCancel }: FormViewProps) {
  const { t } = useT<ProdKey>();
  const start = useMemo(() => (editing ? formOf(editing) : emptyForm()), [editing]);
  const [form, setForm] = useState<ProductForm>(start);
  const [tried, setTried] = useState(false);
  const [round, setRound] = useState(0);
  const errors = tried ? checkForm(form, store.list, store.today, editing?.sku) : {};
  const dirty = !sameForm(form, start);
  const title = editing ? t('prod.form.editTitle') : t('prod.form.addTitle');
  const props = { form, onChange: setForm, errors };

  const cancel = async (e?: MouseEvent) => {
    e?.preventDefault();
    if (dirty) {
      const leave = await confirm({
        destructive: true,
        title: t('prod.leaveTitle'),
        description: t('prod.leaveText'),
        confirmLabel: t('prod.leave'),
      });
      if (!leave) return;
    }
    onCancel();
  };

  const clear = () => {
    setForm(emptyForm());
    setTried(false);
    setRound((n) => n + 1);
  };

  return (
    <AppShell.Page width="detail" back={{ onClick: () => void cancel() }} bottomBar={false}>
      <PageHeader.Root>
        <PageHeader.Back onClick={(e) => void cancel(e)}>{t('prod.form.back')}</PageHeader.Back>
        <PageHeader.Title>{title}</PageHeader.Title>
      </PageHeader.Root>
      <FormPage.Root
        key={round}
        title={title}
        dirty={dirty}
        onSubmit={async ({ andNew }) => {
          setTried(true);
          const found = checkForm(form, store.list, store.today, editing?.sku);
          if (Object.keys(found).length > 0) return false;
          const saved = editing ? await store.update(editing.sku, form) : await store.add(form);
          const name = saved.name;
          if (editing) notify(t('prod.saved', { name }), 'success');
          else notify(t('prod.added', { name }), 'success', t(andNew ? 'prod.addedSku' : 'prod.skuLine', { sku: saved.sku }));
          if (!andNew) onDone(saved);
        }}
      >
        <FormPage.Nav />
        <InfoSection {...props} />
        <UnitsSection {...props} />
        {!editing && <StockSection {...props} />}
        <MakersSection {...props} />
        <LabelSection {...props} />
        <FormPage.SaveBar onCancel={() => void cancel()} onSaveAndNew={editing ? undefined : clear} />
      </FormPage.Root>
    </AppShell.Page>
  );
}
