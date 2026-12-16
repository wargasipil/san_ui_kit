import { Field, HStack, RadioGroup, Switch } from '@chakra-ui/react';
import { TimePicker, useT } from '@wargasipil/san-ui-kit';
import type { SettingsKey } from '../messages';
import type { FormPart, Settings } from '../settings';
import { FieldGroup } from './FieldGroup';
import { TextField } from './TextField';

const choices: { value: Settings['notifyOn']; label: SettingsKey }[] = [
  { value: 'failures', label: 'settings.notifyFailures' },
  { value: 'all', label: 'settings.notifyAll' },
];

// ReportsGroup: the Telegram chat, which runs it hears about and the daily
// summary (its time is picked with the kit's TimePicker).
export function ReportsGroup({ form }: { form: FormPart }) {
  const { t } = useT<SettingsKey>();
  const { values, errors, set } = form;
  return (
    <FieldGroup title={t('settings.reports')}>
      <TextField form={form} field="chat" label="settings.chat" help="settings.chatHelp" required />
      <Field.Root>
        <Field.Label id="notify-on">{t('settings.notifyOn')}</Field.Label>
        <RadioGroup.Root
          aria-labelledby="notify-on"
          colorPalette="brand"
          value={values.notifyOn}
          onValueChange={(e) => set('notifyOn', e.value as Settings['notifyOn'])}
        >
          <HStack gap="6" wrap="wrap">
            {choices.map((c) => (
              <RadioGroup.Item key={c.value} value={c.value} minH="11">
                <RadioGroup.ItemHiddenInput />
                <RadioGroup.ItemIndicator />
                <RadioGroup.ItemText>{t(c.label)}</RadioGroup.ItemText>
              </RadioGroup.Item>
            ))}
          </HStack>
        </RadioGroup.Root>
      </Field.Root>
      <Switch.Root colorPalette="brand" checked={values.summary} onCheckedChange={(e) => set('summary', e.checked)}>
        <Switch.HiddenInput />
        <Switch.Control>
          <Switch.Thumb />
        </Switch.Control>
        <Switch.Label>{t('settings.summary')}</Switch.Label>
      </Switch.Root>
      {values.summary && (
        <Field.Root required invalid={errors.summaryTime !== undefined} maxW="xs">
          <Field.Label>
            {t('settings.summaryTime')}
            <Field.RequiredIndicator />
          </Field.Label>
          <TimePicker
            label={t('settings.summaryTime')}
            value={values.summaryTime}
            onValueChange={({ value }) => set('summaryTime', value)}
            step={15}
            invalid={errors.summaryTime !== undefined}
          />
          {errors.summaryTime && <Field.ErrorText>{t(errors.summaryTime)}</Field.ErrorText>}
        </Field.Root>
      )}
    </FieldGroup>
  );
}
