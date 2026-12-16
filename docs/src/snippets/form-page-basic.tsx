import { Box, Field, Input, SimpleGrid, Text, Textarea } from '@chakra-ui/react';
import { FormPage, MoneyInput, notify, PageHeader, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import type { DemoKey } from '../demoMessages';

// A big form on its own page: five sections listed on the left, a save bar
// stuck to the bottom. Save checks the form first: the strip's price is under
// ten tablets, so "Units & prices" turns red with its count and the page goes
// there (onSubmit returns false). Fix the price (15.000 or more) to save.
// Inside an app the page sits in <AppShell.Page width="detail" bottomBar={false}>.

const TABLET = 1500;
const units = [
  { unit: 'Tablet', contains: null, name: 'tablet', price: TABLET },
  { unit: 'Strip', contains: '10 tablet', name: 'strip', price: 12000 },
  { unit: 'Box', contains: '10 strip', name: 'box', price: 140000 },
];

type Errors = { name?: string; strip?: string };

export default function FormPageBasic() {
  const { t } = useT<DemoKey>();
  const [errors, setErrors] = useState<Errors>({});
  const [dirty, setDirty] = useState(false);
  const [round, setRound] = useState(0);
  return (
    <Box maxW="960px" mx="auto" px={{ base: '4', md: '6' }} py="6">
      <PageHeader.Root>
        <PageHeader.Back onClick={(e) => e.preventDefault()}>{t('demo.formPage.back')}</PageHeader.Back>
        <PageHeader.Title>{t('demo.formPage.title')}</PageHeader.Title>
      </PageHeader.Root>
      <FormPage.Root
        key={round}
        title={t('demo.formPage.title')}
        dirty={dirty}
        onChange={() => setDirty(true)}
        onSubmit={async ({ data }) => {
          const name = String(data.get('name') ?? '').trim();
          const next: Errors = {};
          if (name === '') next.name = t('demo.formPage.nameRequired');
          if (Number(data.get('strip') ?? 0) < TABLET * 10) next.strip = t('demo.formPage.priceError');
          setErrors(next);
          if (Object.keys(next).length > 0) return false;
          // The app sends the form to its server here, then opens the new medicine's page.
          await new Promise((resolve) => setTimeout(resolve, 800));
          notify(t('demo.formPage.saved', { name }), 'success');
          setDirty(false);
        }}
      >
        <FormPage.Nav />
        <FormPage.Section id="info" title={t('demo.formPage.info')} errors={errors.name ? 1 : 0}>
          <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
            <Field.Root required invalid={!!errors.name}>
              <Field.Label>
                {t('demo.formPage.name')} <Field.RequiredIndicator />
              </Field.Label>
              <Input name="name" defaultValue="Cetirizine 10 mg" />
              <Field.ErrorText>{errors.name}</Field.ErrorText>
            </Field.Root>
            <Field.Root>
              <Field.Label>
                {t('demo.formPage.sku')}{' '}
                <Text as="span" color="ink.muted" fontWeight="normal">
                  {t('demo.formPage.optional')}
                </Text>
              </Field.Label>
              <Input name="sku" placeholder={t('demo.formPage.skuHint')} />
            </Field.Root>
            <Field.Root required>
              <Field.Label>
                {t('demo.formPage.category')} <Field.RequiredIndicator />
              </Field.Label>
              <Input name="category" defaultValue="Obat keras › Antihistamin" />
            </Field.Root>
            <Field.Root>
              <Field.Label>{t('demo.formPage.barcode')}</Field.Label>
              <Input name="barcode" inputMode="numeric" placeholder={t('demo.formPage.barcodeHint')} />
            </Field.Root>
          </SimpleGrid>
        </FormPage.Section>
        <FormPage.Section id="units" title={t('demo.formPage.units')} errors={errors.strip ? 1 : 0}>
          {units.map((u, i) => (
            <SimpleGrid key={u.name} gap="3" templateColumns={{ base: '1fr 1fr', md: '8rem 8rem 1fr' }}>
              <Field.Root>
                <Field.Label srOnly={i > 0}>{t('demo.formPage.unit')}</Field.Label>
                <Input defaultValue={u.unit} />
              </Field.Root>
              <Field.Root>
                <Field.Label srOnly={i > 0}>{t('demo.formPage.contains')}</Field.Label>
                <Input defaultValue={u.contains ?? ''} placeholder={t('demo.formPage.baseUnit')} />
              </Field.Root>
              <Field.Root invalid={u.name === 'strip' && !!errors.strip} gridColumn={{ base: '1 / -1', md: 'auto' }}>
                <Field.Label srOnly={i > 0}>{t('demo.formPage.price')}</Field.Label>
                <MoneyInput name={u.name} defaultValue={u.price} />
                <Field.ErrorText>{u.name === 'strip' && errors.strip}</Field.ErrorText>
              </Field.Root>
            </SimpleGrid>
          ))}
        </FormPage.Section>
        <FormPage.Section id="stock" title={t('demo.formPage.stock')} optional>
          <SimpleGrid columns={{ base: 1, md: 3 }} gap="4">
            <Field.Root>
              <Field.Label>{t('demo.formPage.quantity')}</Field.Label>
              <Input name="quantity" inputMode="numeric" />
            </Field.Root>
            <Field.Root>
              <Field.Label>{t('demo.formPage.batch')}</Field.Label>
              <Input name="batch" />
            </Field.Root>
            <Field.Root>
              <Field.Label>{t('demo.formPage.expiry')}</Field.Label>
              <Input name="expiry" placeholder="12/27" />
            </Field.Root>
          </SimpleGrid>
        </FormPage.Section>
        <FormPage.Section id="makers" title={t('demo.formPage.makers')}>
          <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
            <Field.Root>
              <Field.Label>{t('demo.formPage.manufacturer')}</Field.Label>
              <Input name="manufacturer" defaultValue="PT Sinar Farma Nusa" />
            </Field.Root>
            <Field.Root>
              <Field.Label>{t('demo.formPage.supplier')}</Field.Label>
              <Input name="supplier" defaultValue="CV Medika Lestari" />
            </Field.Root>
          </SimpleGrid>
        </FormPage.Section>
        <FormPage.Section id="labels" title={t('demo.formPage.labels')}>
          <Field.Root>
            <Field.Label>{t('demo.formPage.labelText')}</Field.Label>
            <Textarea name="label" rows={2} defaultValue="Cetirizine 10 mg · 1x sehari" />
          </Field.Root>
        </FormPage.Section>
        <FormPage.SaveBar
          onCancel={() => notify(t('demo.formPage.cancelled'))}
          onSaveAndNew={() => {
            setErrors({});
            setDirty(false);
            setRound((n) => n + 1);
          }}
        />
      </FormPage.Root>
    </Box>
  );
}
