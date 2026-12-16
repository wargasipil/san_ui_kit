import { Button, Field, HStack, Input, Switch, Textarea } from '@chakra-ui/react';
import { BusyButton, notify, SanForm, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import { sleep } from '../data';
import type { DemoKey } from '../demoMessages';

// While the form saves, every field and Cancel are locked and Save shows only
// a spinner (keeping its width), so nothing is sent twice. A failed save
// unlocks the form and shows an error toast with "Try again"; an empty name is
// a validation answer, shown next to the field.
export default function SanFormBasic() {
  const { t } = useT<DemoKey>();
  const [failNext, setFailNext] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);

  const save = async ({ data }: { data: FormData }) => {
    const name = String(data.get('name') ?? '').trim();
    setNameError(name === '' ? t('demo.form.nameRequired') : null);
    if (name === '') return;
    await sleep(1500); // the request to the server
    if (failNext) {
      setFailNext(false);
      throw Object.assign(new Error(t('demo.error.noAnswer')), { status: 504 });
    }
    notify(t('demo.form.saved', { name }), 'success');
  };

  return (
    <SanForm onSubmit={save} noValidate maxW="md">
      <Field.Root required invalid={nameError !== null}>
        <Field.Label>{t('demo.table.name')}</Field.Label>
        <Input name="name" defaultValue={t('demo.run.postThreads')} />
        <Field.ErrorText>{nameError}</Field.ErrorText>
      </Field.Root>
      <Field.Root>
        <Field.Label>{t('demo.form.schedule')}</Field.Label>
        <Input name="schedule" defaultValue={t('demo.form.scheduleValue')} />
      </Field.Root>
      <Field.Root>
        <Field.Label>{t('demo.form.note')}</Field.Label>
        <Textarea name="note" defaultValue={t('demo.form.noteValue')} />
      </Field.Root>
      <Switch.Root checked={failNext} onCheckedChange={(e) => setFailNext(e.checked)} colorPalette="brand">
        <Switch.HiddenInput />
        <Switch.Control>
          <Switch.Thumb />
        </Switch.Control>
        <Switch.Label>{t('demo.form.failNext')}</Switch.Label>
      </Switch.Root>
      <HStack justify="flex-end">
        <Button variant="outline">{t('confirm.cancel')}</Button>
        <BusyButton type="submit" busyLabel={t('demo.saving')} colorPalette="brand">
          {t('demo.save')}
        </BusyButton>
      </HStack>
    </SanForm>
  );
}
