import { Button, chakra, Flex } from '@chakra-ui/react';
import { notify, SettingsPage, useT } from '@wargasipil/san-ui-kit';
import { CopyIcon } from 'lucide-react';
import { remoteAddress } from '../data';
import type { SsetPageKey } from '../messages';
import type { ShopSettingsStore } from '../useShopSettings';
import { Toggle } from './Toggle';

// RemoteSection is Settings > Remote access: the switch, and the address to
// open from outside the shop with a Copy button while it is on.
export function RemoteSection({ store }: { store: ShopSettingsStore }) {
  const { t } = useT<SsetPageKey>();
  const { values, set } = store;
  const copy = async () => {
    await navigator.clipboard?.writeText(`https://${remoteAddress}`).catch(() => undefined);
    notify(t('sset.rm.copied'), 'success');
  };
  return (
    <SettingsPage.Card title={t('sset.sec.remote')} description={t('sset.rm.text')}>
      <SettingsPage.Row label={t('sset.rm.on')} help={t('sset.rm.onHelp')} labelId="sset-remote" inline>
        <Toggle checked={values.remote} onChange={(v) => set('remote', v)} labelledBy="sset-remote" />
      </SettingsPage.Row>
      {values.remote && (
        <SettingsPage.Row label={t('sset.rm.address')} help={t('sset.rm.addressHelp')} labelId="sset-address">
          <Flex align="center" gap="2" minW="0" flexWrap="wrap">
            <chakra.code textStyle="sm" color="ink" minW="0" wordBreak="break-all" aria-labelledby="sset-address">
              https://{remoteAddress}
            </chakra.code>
            <Button size="sm" variant="outline" onClick={() => void copy()}>
              <CopyIcon aria-hidden="true" />
              {t('sset.rm.copy')}
            </Button>
          </Flex>
        </SettingsPage.Row>
      )}
    </SettingsPage.Card>
  );
}
