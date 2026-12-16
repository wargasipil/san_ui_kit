import { Text } from '@chakra-ui/react';
import {
  DetailPage,
  type DetailTabTree,
  FactList,
  icons,
  notify,
  StatusBadge,
  SummaryTiles,
  useT,
} from '@wargasipil/san-ui-kit';
import { LayoutGridIcon, PackageIcon, ReceiptTextIcon, TruckIcon } from 'lucide-react';
import { useMemo } from 'react';
import type { DemoKey } from '../demoMessages';

// A made-up supplier.
const supplier = 'PT Contoh Medika';

// A supplier: only four tabs, still in the rail (rule 2), and a warning
// that opens the Invoices tab.
export default function DetailPageBasic() {
  const { t } = useT<DemoKey>();
  const tabs = useMemo<DetailTabTree>(
    () => [
      { value: 'summary', label: t('demo.detail.summary'), icon: <LayoutGridIcon /> },
      {
        label: t('demo.detail.buying'),
        tabs: [
          { value: 'products', label: t('demo.detail.products'), icon: <PackageIcon />, count: 18 },
          { value: 'orders', label: t('demo.detail.orders'), icon: <TruckIcon />, count: 42 },
        ],
      },
      {
        label: t('demo.detail.money'),
        tabs: [
          { value: 'invoices', label: t('demo.detail.invoices'), icon: <ReceiptTextIcon />, count: 2, needsAction: true },
        ],
      },
    ],
    [t],
  );

  return (
    <DetailPage.Root tabs={tabs} defaultValue="summary" p="4">
      <DetailPage.Header
        back={{ label: t('demo.detail.allSuppliers'), onClick: (e) => e.preventDefault() }}
        media={<TruckIcon />}
        title={supplier}
        status={<StatusBadge status="passed" size="sm" label={t('demo.detail.active')} />}
        subtitle={t('demo.detail.subtitle')}
        actions={{
          main: {
            value: 'order',
            label: t('demo.detail.newOrder'),
            icon: <icons.add />,
            onSelect: () => notify(t('demo.detail.orderStarted'), 'success'),
          },
          others: [
            { value: 'call', label: t('demo.detail.call'), onSelect: () => notify(t('demo.detail.calling'), 'info') },
          ],
          more: [{ value: 'delete', label: t('demo.detail.delete'), icon: <icons.delete />, destructive: true }],
        }}
      />
      <DetailPage.Warnings
        items={[
          {
            id: 'overdue',
            severity: 'urgent',
            text: t('demo.detail.overdue'),
            linkLabel: t('demo.detail.seeInvoices'),
            tab: 'invoices',
          },
          {
            id: 'due',
            severity: 'soon',
            text: t('demo.detail.dueSoon'),
            linkLabel: t('demo.detail.seeInvoices'),
            tab: 'invoices',
          },
        ]}
      />
      <DetailPage.Tabs>
        <DetailPage.Panel value="summary">
          <SummaryTiles.Root mb="4">
            <SummaryTiles.Tile
              label={t('demo.detail.owed')}
              value="Rp 4,2 jt"
              context={t('demo.detail.owedContext')}
              tone="danger"
            />
            <SummaryTiles.Tile label={t('demo.detail.ordersMonth')} value="4" context={t('demo.detail.ordersContext')} />
            <SummaryTiles.Tile label={t('demo.detail.leadTime')} value="2,5" context={t('demo.detail.leadContext')} />
          </SummaryTiles.Root>
          <FactList
            title={t('demo.detail.contact')}
            items={[
              { id: 'phone', label: t('demo.detail.phone'), value: '021 555 0142' },
              { id: 'terms', label: t('demo.detail.terms'), value: t('demo.detail.termsValue') },
            ]}
          />
        </DetailPage.Panel>
        {['products', 'orders', 'invoices'].map((v) => (
          <DetailPage.Panel key={v} value={v}>
            <Text color="ink.muted">{t('demo.detail.content')}</Text>
          </DetailPage.Panel>
        ))}
      </DetailPage.Tabs>
    </DetailPage.Root>
  );
}
