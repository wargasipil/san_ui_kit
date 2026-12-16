import { chakra } from '@chakra-ui/react';
import { BusyButton, notify, SettingsPage, useBusyAction, useT } from '@wargasipil/san-ui-kit';
import { RefreshCwIcon } from 'lucide-react';
import { appVersion, now } from '../data';
import type { SsetPageKey } from '../messages';
import { backupTime } from '../records';
import type { ShopSettingsStore } from '../useShopSettings';
import { Toggle } from './Toggle';

// UpdatesSection is Settings > Updates: the version with Check for updates,
// and installing updates by itself at night.
export function UpdatesSection({ store }: { store: ShopSettingsStore }) {
  const { t, lang } = useT<SsetPageKey>();
  const { values, set } = store;
  const check = useBusyAction(async () => {
    await new Promise((r) => setTimeout(r, 700));
    notify(t('sset.up.latest'), 'success', t('sset.up.latestHint', { v: appVersion }));
  });
  return (
    <SettingsPage.Card title={t('sset.sec.updates')} description={t('sset.up.text')}>
      <SettingsPage.Row
        label={t('sset.up.version')}
        help={t('sset.up.versionHelp', { time: backupTime(now, lang) })}
        labelId="sset-version"
      >
        <chakra.span fontWeight="semibold" aria-labelledby="sset-version">
          {t('sset.v', { v: appVersion })}
        </chakra.span>
        <BusyButton size="sm" variant="outline" busy={check.busy} onClick={() => void check.run()}>
          <RefreshCwIcon aria-hidden="true" />
          {t('sset.up.check')}
        </BusyButton>
      </SettingsPage.Row>
      <SettingsPage.Row label={t('sset.up.auto')} help={t('sset.up.autoHelp')} labelId="sset-autoupdate" inline>
        <Toggle checked={values.autoUpdate} onChange={(v) => set('autoUpdate', v)} labelledBy="sset-autoupdate" />
      </SettingsPage.Row>
    </SettingsPage.Card>
  );
}
