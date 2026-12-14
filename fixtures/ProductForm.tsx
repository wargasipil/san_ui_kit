import { Field, Input, SimpleGrid, Textarea } from '@chakra-ui/react';
import { FormPage, MoneyInput, notify } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import { useStoryText } from './storyText';

// The "Add medicine" form of the FormPage stories: five sections, the strip
// price in "Units & prices" too low for ten tablets (a validation answer),
// "Opening stock" optional. Made-up values.

export interface ProductFormProps {
  // onSave runs with the form's values after the checks pass.
  // With `secondary`, it also gets the action that saved ('save' or 'draft').
  onSave(values: Record<string, FormDataEntryValue>, andNew: boolean, action?: string): unknown;
  onCancel?(): void;
  // busy locks the form from the outside.
  busy?: boolean;
  andNew?: boolean;
  fullScreen?: 'auto' | boolean;
  // strip is the strip's price; the default (12.000) is under ten tablets, an error.
  strip?: number;
  // secondary adds "Save draft", the save bar's secondary action.
  secondary?: boolean;
  // nav: false leaves the section list out.
  nav?: boolean;
  // summary adds the save bar's summary line ("Total 3 units", a price).
  summary?: boolean;
}

type Errors = { name?: string; strip?: string };

const TABLET = 1500;

export function ProductForm(props: ProductFormProps) {
  const { onSave, onCancel = () => {}, busy, andNew = true, fullScreen, strip = 12000 } = props;
  const { secondary = false, nav = true, summary = false } = props;
  const { t, error } = useStoryText();
  const [errors, setErrors] = useState<Errors>({});
  const [dirty, setDirty] = useState(false);
  const [round, setRound] = useState(0);
  const count = (keys: (keyof Errors)[]) => keys.filter((k) => errors[k]).length;
  return (
    <FormPage.Root
      key={round}
      title={t('story.formPage.title')}
      busy={busy}
      dirty={dirty}
      fullScreen={fullScreen}
      onChange={() => setDirty(true)}
      onSubmit={async ({ data, andNew: again, action }) => {
        const next: Errors = {};
        if (String(data.get('name') ?? '').trim() === '') next.name = t('story.formPage.nameRequired');
        if (Number(data.get('strip') ?? 0) < TABLET * 10) next.strip = t('story.formPage.priceError');
        setErrors(next);
        if (Object.keys(next).length > 0) return false;
        try {
          const values = Object.fromEntries(data);
          await (secondary ? onSave(values, again, action) : onSave(values, again));
        } catch (e) {
          throw error(e);
        }
        notify(t('story.formPage.saved'), 'success');
        setDirty(false);
      }}
    >
      {nav && <FormPage.Nav />}
      <FormPage.Section id="info" title={t('story.formPage.info')} errors={count(['name'])}>
        <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
          <Field.Root required invalid={!!errors.name}>
            <Field.Label>
              {t('story.formPage.name')} <Field.RequiredIndicator />
            </Field.Label>
            <Input name="name" defaultValue="Cetirizine 10 mg" />
            <Field.ErrorText>{errors.name}</Field.ErrorText>
          </Field.Root>
          <Field.Root>
            <Field.Label>{`${t('story.formPage.sku')} ${t('story.formPage.optional')}`}</Field.Label>
            <Input name="sku" placeholder={t('story.formPage.skuHint')} />
          </Field.Root>
          <Field.Root required>
            <Field.Label>
              {t('story.formPage.category')} <Field.RequiredIndicator />
            </Field.Label>
            <Input name="category" defaultValue="Obat keras › Antihistamin" />
          </Field.Root>
          <Field.Root>
            <Field.Label>{t('story.formPage.barcode')}</Field.Label>
            <Input name="barcode" inputMode="numeric" />
          </Field.Root>
        </SimpleGrid>
      </FormPage.Section>
      <FormPage.Section id="units" title={t('story.formPage.units')} errors={count(['strip'])}>
        <UnitRow unit="Tablet" contains="—" name="tablet" price={TABLET} first />
        <UnitRow unit="Strip" contains="10 tablet" name="strip" price={strip} error={errors.strip} />
        <UnitRow unit="Box" contains="10 strip" name="box" price={140000} />
      </FormPage.Section>
      <FormPage.Section id="stock" title={t('story.formPage.stock')} optional>
        <SimpleGrid columns={{ base: 1, md: 3 }} gap="4">
          <Field.Root>
            <Field.Label>{t('story.formPage.quantity')}</Field.Label>
            <Input name="quantity" inputMode="numeric" />
          </Field.Root>
          <Field.Root>
            <Field.Label>{t('story.formPage.batch')}</Field.Label>
            <Input name="batch" />
          </Field.Root>
          <Field.Root>
            <Field.Label>{t('story.formPage.expiry')}</Field.Label>
            <Input name="expiry" placeholder="12/27" />
          </Field.Root>
        </SimpleGrid>
      </FormPage.Section>
      <FormPage.Section id="makers" title={t('story.formPage.makers')}>
        <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
          <Field.Root>
            <Field.Label>{t('story.formPage.manufacturer')}</Field.Label>
            <Input name="manufacturer" defaultValue="PT Sinar Farma Nusa" />
          </Field.Root>
          <Field.Root>
            <Field.Label>{t('story.formPage.supplier')}</Field.Label>
            <Input name="supplier" defaultValue="CV Medika Lestari" />
          </Field.Root>
        </SimpleGrid>
      </FormPage.Section>
      <FormPage.Section id="labels" title={t('story.formPage.labels')}>
        <Field.Root>
          <Field.Label>{t('story.formPage.labelText')}</Field.Label>
          <Textarea name="label" rows={2} defaultValue="Cetirizine 10 mg · 1x sehari" />
        </Field.Root>
      </FormPage.Section>
      <FormPage.SaveBar
        onCancel={onCancel}
        secondaryAction={secondary ? { value: 'draft', label: t('story.formPage.saveDraft') } : undefined}
        summary={summary ? { label: t('story.formPage.total'), value: 'Rp 155.500' } : undefined}
        onSaveAndNew={
          andNew
            ? () => {
                setErrors({});
                setRound((n) => n + 1);
              }
            : undefined
        }
      />
    </FormPage.Root>
  );
}

interface UnitRowProps {
  unit: string;
  contains: string;
  name: string;
  price: number;
  error?: string;
  // first shows the column names; later rows keep them for screen readers only.
  first?: boolean;
}

function UnitRow({ unit, contains, name, price, error, first = false }: UnitRowProps) {
  const { t } = useStoryText();
  return (
    <SimpleGrid columns={3} gap="3" templateColumns={{ base: '1fr 1fr', md: '8rem 8rem 1fr' }}>
      <Field.Root>
        <Field.Label srOnly={!first}>{t('story.formPage.unit')}</Field.Label>
        <Input defaultValue={unit} />
      </Field.Root>
      <Field.Root>
        <Field.Label srOnly={!first}>{t('story.formPage.contains')}</Field.Label>
        <Input defaultValue={contains} />
      </Field.Root>
      <Field.Root invalid={!!error} gridColumn={{ base: '1 / -1', md: 'auto' }}>
        <Field.Label srOnly={!first}>{t('story.formPage.price')}</Field.Label>
        <MoneyInput name={name} defaultValue={price} />
        <Field.ErrorText>{error}</Field.ErrorText>
      </Field.Root>
    </SimpleGrid>
  );
}
