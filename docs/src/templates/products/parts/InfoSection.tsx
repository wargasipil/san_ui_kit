import { Flex, Input, InputGroup, NativeSelect, SimpleGrid } from '@chakra-ui/react';
import { FormPage, useT } from '@wargasipil/san-ui-kit';
import { ScanBarcodeIcon } from 'lucide-react';
import { errorsIn } from '../checks';
import { groups, subCategories } from '../choices';
import { type SectionProps, withCategory } from '../form';
import type { ProdKey } from '../messages';
import { FormField } from './FormField';
import { PhotoBox } from './PhotoBox';

// InfoSection is the first card, "Information": the photo box on the left,
// then the name (required), the SKU (optional: made from the name when left
// empty), the category (required: a sub-category, shown with its group as
// "Obat keras › Antibiotik") and the barcode (scanned or typed).
export function InfoSection({ form, onChange, errors }: SectionProps) {
  const { t } = useT<ProdKey>();
  const set = (change: Partial<typeof form>) => onChange({ ...form, ...change });
  return (
    <FormPage.Section id="info" title={t('prod.sec.info')} errors={errorsIn(errors, 'info')}>
      <Flex gap="5" direction={{ base: 'column', sm: 'row' }} align="flex-start">
        <PhotoBox value={form.photo} onChange={(photo) => set({ photo })} />
        <SimpleGrid columns={{ base: 1, md: 2 }} gap="4" flex="1" w="full">
          <FormField label={t('prod.form.name')} required error={errors.name}>
            <Input
              name="name"
              value={form.name}
              onChange={(e) => set({ name: e.target.value })}
              placeholder={t('prod.form.namePlaceholder')}
              data-testid="prod-name"
            />
          </FormField>
          <FormField label={t('prod.form.sku')} optional error={errors.sku}>
            <Input
              name="sku"
              value={form.sku}
              onChange={(e) => set({ sku: e.target.value })}
              placeholder={t('prod.form.skuPlaceholder')}
              fontFamily={form.sku ? 'mono' : undefined}
              data-testid="prod-sku"
            />
          </FormField>
          <FormField label={t('prod.form.category')} required error={errors.category}>
            <NativeSelect.Root>
              <NativeSelect.Field
                name="category"
                value={form.category}
                onChange={(e) => onChange(withCategory(form, e.target.value))}
                data-testid="prod-category"
              >
                <option value="" disabled>
                  {t('prod.form.pickCategory')}
                </option>
                {groups.map((g) => (
                  <optgroup key={g.id} label={g.name}>
                    {subCategories
                      .filter((s) => s.parent === g.id)
                      .map((s) => (
                        <option key={s.id} value={s.id}>
                          {`${g.name} › ${s.name}`}
                        </option>
                      ))}
                  </optgroup>
                ))}
              </NativeSelect.Field>
              <NativeSelect.Indicator />
            </NativeSelect.Root>
          </FormField>
          <FormField label={t('prod.form.barcode')} error={errors.barcode}>
            <InputGroup startElement={<ScanBarcodeIcon size={16} />}>
              <Input
                name="barcode"
                inputMode="numeric"
                value={form.barcode}
                onChange={(e) => set({ barcode: e.target.value })}
                placeholder={t('prod.form.barcodePlaceholder')}
                data-testid="prod-barcode"
              />
            </InputGroup>
          </FormField>
        </SimpleGrid>
      </Flex>
    </FormPage.Section>
  );
}
