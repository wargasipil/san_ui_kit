import { Button, NativeSelect, Textarea } from '@chakra-ui/react';
import { notify, SettingsPage, useT } from '@wargasipil/san-ui-kit';
import { PrinterIcon } from 'lucide-react';
import type { SsetPageKey } from '../messages';
import type { Paper, Printer } from '../settings';
import type { ShopSettingsStore } from '../useShopSettings';
import { Choice } from './Choice';
import { Toggle } from './Toggle';

const printers: readonly Printer[] = ['usb', 'bluetooth', 'none'];

// PrintingSection is Settings > Printing: the receipt's printer, paper width,
// the text under the total and printing after payment; Test print on the
// right of the title.
export function PrintingSection({ store }: { store: ShopSettingsStore }) {
  const { t } = useT<SsetPageKey>();
  const { values, set } = store;
  return (
    <SettingsPage.Card
      title={t('sset.pr.title')}
      description={t('sset.pr.text')}
      actions={
        <Button size="sm" variant="outline" onClick={() => notify(t('sset.pr.tested'), 'success')}>
          <PrinterIcon aria-hidden="true" />
          {t('sset.pr.test')}
        </Button>
      }
    >
      <SettingsPage.Row label={t('sset.pr.printer')} help={t('sset.pr.printerHelp')} htmlFor="sset-printer">
        <NativeSelect.Root maxW={{ md: '22rem' }}>
          <NativeSelect.Field
            id="sset-printer"
            value={values.printer}
            onChange={(e) => set('printer', e.currentTarget.value as Printer)}
          >
            {printers.map((p) => (
              <option key={p} value={p}>
                {t(`sset.pr.printer.${p}`)}
              </option>
            ))}
          </NativeSelect.Field>
          <NativeSelect.Indicator />
        </NativeSelect.Root>
      </SettingsPage.Row>
      <SettingsPage.Row label={t('sset.pr.paper')} help={t('sset.pr.paperHelp')} labelId="sset-paper">
        <Choice<Paper>
          value={values.paper}
          labelledBy="sset-paper"
          items={[
            { value: '58', label: t('sset.pr.mm', { n: 58 }) },
            { value: '80', label: t('sset.pr.mm', { n: 80 }) },
          ]}
          onChange={(v) => set('paper', v)}
        />
      </SettingsPage.Row>
      <SettingsPage.Row label={t('sset.pr.footer')} help={t('sset.pr.footerHelp')} htmlFor="sset-footer">
        <Textarea
          id="sset-footer"
          rows={2}
          autoresize
          maxW={{ md: '22rem' }}
          placeholder={t('sset.pr.footerPlaceholder')}
          value={values.footer}
          onChange={(e) => set('footer', e.currentTarget.value)}
        />
      </SettingsPage.Row>
      <SettingsPage.Row label={t('sset.pr.auto')} help={t('sset.pr.autoHelp')} labelId="sset-autoprint" inline>
        <Toggle checked={values.autoPrint} onChange={(v) => set('autoPrint', v)} labelledBy="sset-autoprint" />
      </SettingsPage.Row>
    </SettingsPage.Card>
  );
}
