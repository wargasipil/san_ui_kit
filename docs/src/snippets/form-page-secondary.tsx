import { Field, Input } from '@chakra-ui/react';
import { FormPage, notify, useT } from '@wargasipil/san-ui-kit';
import type { DemoKey } from '../demoMessages';

// The save bar's secondaryAction: one more way to save, an outline button
// before the solid one. onSubmit gets its value as `action` ("draft"
// here); the solid Save gives no action. This form has one section, so it
// leaves FormPage.Nav out and the section takes the whole width.
export default function FormPageSecondary() {
  const { t } = useT<DemoKey>();
  return (
    <FormPage.Root
      title={t('demo.formPage2.title')}
      fullScreen={false}
      onSubmit={async ({ action }) => {
        await new Promise((resolve) => setTimeout(resolve, 600));
        notify(action === 'draft' ? t('demo.formPage2.drafted') : t('demo.formPage2.saved'), 'success');
      }}
    >
      <FormPage.Section id="order" title={t('demo.formPage2.section')}>
        <Field.Root>
          <Field.Label>{t('demo.formPage2.supplier')}</Field.Label>
          <Input name="supplier" defaultValue="PT Sumber Sehat" />
        </Field.Root>
      </FormPage.Section>
      <FormPage.SaveBar
        onCancel={() => undefined}
        secondaryAction={{ value: 'draft', label: t('demo.formPage2.draft') }}
      />
    </FormPage.Root>
  );
}
