import { Button, Field, Input, SimpleGrid, Text, Textarea } from '@chakra-ui/react';
import { FormDialog, notify, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import type { DemoKey } from '../demoMessages';

// A small form in a dialog: the name is required, the code may stay empty
// (the app makes one). Save checks the fields first: a missing name is
// answered next to the field and the dialog stays open (return false).
export default function FormDialogBasic() {
  const { t } = useT<DemoKey>();
  const [open, setOpen] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);
  const [count, setCount] = useState(5);

  return (
    <>
      <Button size="sm" colorPalette="brand" onClick={() => setOpen(true)}>
        {t('demo.formDialog.add')}
      </Button>
      <FormDialog
        open={open}
        onOpenChange={(d) => {
          setOpen(d.open);
          if (!d.open) setNameError(null);
        }}
        title={t('demo.formDialog.title')}
        description={t('demo.formDialog.description')}
        onSubmit={async ({ data }) => {
          const name = String(data.get('name') ?? '').trim();
          if (name === '') {
            setNameError(t('demo.formDialog.nameRequired'));
            return false;
          }
          setNameError(null);
          // The app sends the form to its server here.
          await new Promise((resolve) => setTimeout(resolve, 800));
          const code = String(data.get('code') ?? '').trim() || `SUP-${String(count + 1).padStart(3, '0')}`;
          setCount((n) => n + 1);
          notify(t('demo.formDialog.saved', { name, code }), 'success');
        }}
      >
        <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
          <Field.Root>
            <Field.Label>
              {t('demo.formDialog.code')}{' '}
              <Text as="span" color="ink.muted" fontWeight="normal">
                {t('demo.formDialog.optional')}
              </Text>
            </Field.Label>
            <Input name="code" placeholder={`SUP-${String(count + 1).padStart(3, '0')}`} />
            <Field.HelperText>{t('demo.formDialog.codeHint')}</Field.HelperText>
          </Field.Root>
          <Field.Root required invalid={nameError !== null}>
            <Field.Label>
              {t('demo.formDialog.name')} <Field.RequiredIndicator />
            </Field.Label>
            <Input name="name" />
            <Field.ErrorText>{nameError}</Field.ErrorText>
          </Field.Root>
        </SimpleGrid>
        <Field.Root>
          <Field.Label>{t('demo.formDialog.phone')}</Field.Label>
          <Input name="phone" type="tel" />
        </Field.Root>
        <Field.Root>
          <Field.Label>{t('demo.formDialog.note')}</Field.Label>
          <Textarea name="note" rows={2} />
        </Field.Root>
      </FormDialog>
    </>
  );
}
