import { Group, Input, InputAddon } from '@chakra-ui/react';
import { SettingsPage, useT } from '@wargasipil/san-ui-kit';
import { errorText } from '../errors';
import type { SsetPageKey } from '../messages';
import type { ShopKind } from '../settings';
import type { ShopSettingsStore } from '../useShopSettings';
import { Choice } from './Choice';
import { Toggle } from './Toggle';

// GeneralSection is Settings > General: the shop's name and type of business,
// then the stock and sales limits with the prescription scan switch.
export function GeneralSection({ store }: { store: ShopSettingsStore }) {
  const { t } = useT<SsetPageKey>();
  const { values, errors, set } = store;
  return (
    <>
      <SettingsPage.Card title={t('sset.gen.shop')} description={t('sset.gen.shopText')}>
        <SettingsPage.Row
          label={t('sset.gen.appName')}
          help={t('sset.gen.appNameHelp')}
          htmlFor="sset-name"
          error={errorText(t, errors.appName)}
        >
          <Input
            id="sset-name"
            maxW={{ md: '22rem' }}
            value={values.appName}
            aria-invalid={errors.appName ? true : undefined}
            onChange={(e) => set('appName', e.currentTarget.value)}
            data-testid="sset-name"
          />
        </SettingsPage.Row>
        <SettingsPage.Row label={t('sset.gen.kind')} help={t('sset.gen.kindHelp')} labelId="sset-kind">
          <Choice<ShopKind>
            value={values.kind}
            labelledBy="sset-kind"
            items={[
              { value: 'pharmacy', label: t('sset.gen.kind.pharmacy') },
              { value: 'shop', label: t('sset.gen.kind.shop') },
            ]}
            onChange={(v) => set('kind', v)}
          />
        </SettingsPage.Row>
      </SettingsPage.Card>

      <SettingsPage.Card title={t('sset.gen.stock')} description={t('sset.gen.stockText')}>
        <SettingsPage.Row
          label={t('sset.gen.lowStock')}
          help={t('sset.gen.lowStockHelp')}
          htmlFor="sset-low"
          error={errorText(t, errors.lowStock)}
        >
          <Input
            id="sset-low"
            inputMode="numeric"
            maxW={{ md: '9rem' }}
            value={values.lowStock}
            aria-invalid={errors.lowStock ? true : undefined}
            onChange={(e) => set('lowStock', e.currentTarget.value)}
            data-testid="sset-low"
          />
        </SettingsPage.Row>
        <SettingsPage.Row
          label={t('sset.gen.refund')}
          help={t('sset.gen.refundHelp')}
          htmlFor="sset-refund"
          error={errorText(t, errors.refundDays)}
        >
          <Group attached maxW={{ md: '9rem' }} w="full">
            <Input
              id="sset-refund"
              inputMode="numeric"
              value={values.refundDays}
              aria-invalid={errors.refundDays ? true : undefined}
              onChange={(e) => set('refundDays', e.currentTarget.value)}
            />
            <InputAddon>{t('sset.gen.days')}</InputAddon>
          </Group>
        </SettingsPage.Row>
        <SettingsPage.Row label={t('sset.gen.scan')} help={t('sset.gen.scanHelp')} labelId="sset-scan" inline>
          <Toggle checked={values.scanRx} onChange={(v) => set('scanRx', v)} labelledBy="sset-scan" />
        </SettingsPage.Row>
      </SettingsPage.Card>
    </>
  );
}
