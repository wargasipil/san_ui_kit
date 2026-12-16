import { Code, Text } from '@chakra-ui/react';
import { DetailPage, type DetailTabTree, useT } from '@wargasipil/san-ui-kit';
import { LayoutGridIcon, PackageIcon, ReceiptTextIcon } from 'lucide-react';
import { useState } from 'react';
import type { DemoKey } from '../demoMessages';

// The tab in the URL: control the value and keep it in the address, so a
// link or a reload opens the same tab. With a router it is one line each way:
//
//   const [params, setParams] = useSearchParams();
//   <DetailPage.Root tabs={tabs} value={params.get('tab') ?? 'summary'}
//     onValueChange={({ value }) => setParams({ tab: value }, { replace: true })}>
//
// A tab the role cannot open (or a typo in the link) shows the first tab.
// Here a state stands in for the address bar.
export default function DetailPageUrl() {
  const { t } = useT<DemoKey>();
  const [tab, setTab] = useState('orders');
  const tabs: DetailTabTree = [
    { value: 'summary', label: t('demo.detail.summary'), icon: <LayoutGridIcon /> },
    { value: 'orders', label: t('demo.detail.orders'), icon: <PackageIcon /> },
    { value: 'invoices', label: t('demo.detail.invoices'), icon: <ReceiptTextIcon /> },
  ];
  return (
    <DetailPage.Root tabs={tabs} value={tab} onValueChange={({ value }) => setTab(value)} w="full">
      <Text textStyle="sm" color="ink.muted" mb="3">
        {t('demo.detail.address')}: <Code>/suppliers/12?tab={tab}</Code>
      </Text>
      <DetailPage.Tabs>
        {tabs.map((x) =>
          'value' in x ? (
            <DetailPage.Panel key={x.value} value={x.value}>
              <Text color="ink.muted">{t('demo.detail.content')}</Text>
            </DetailPage.Panel>
          ) : null,
        )}
      </DetailPage.Tabs>
    </DetailPage.Root>
  );
}
