import { Flex, Text } from '@chakra-ui/react';
import { DetailPage, FactList, notify, StatusBadge, useT } from '@wargasipil/san-ui-kit';
import { ReceiptTextIcon } from 'lucide-react';
import type { DemoKey } from '../demoMessages';

// A document: one page without tabs (Detail pages rule 2). DetailPage.Root
// gets no tabs; DetailPage.Document puts its children (the lines) on the
// left and `side` (the payment, the info) on the right, one column on
// phones; each part is a white DetailPage.Card with its title row.

const lines = [
  { name: 'Paracetamol 500 mg', qty: 3, price: 4500 },
  { name: 'Amoxicillin 500 mg', qty: 1, price: 25000 },
  { name: 'Vitamin C 500 mg', qty: 2, price: 32000 },
];

export default function DetailPageDocument() {
  const { t, lang } = useT<DemoKey>();
  const money = (v: number) => `Rp ${v.toLocaleString(lang === 'id' ? 'id-ID' : 'en-US')}`;
  const total = lines.reduce((n, l) => n + l.qty * l.price, 0);
  return (
    <DetailPage.Root tabs={[]} w="full">
      <DetailPage.Header
        back={{ label: t('demo.doc.back'), onClick: (e) => e.preventDefault() }}
        media={<ReceiptTextIcon />}
        title="J-2612-0194"
        status={<StatusBadge status="passed" label={t('demo.doc.done')} />}
        subtitle={t('demo.doc.subtitle')}
        actions={{ main: { value: 'print', label: t('demo.doc.print'), onSelect: () => notify(t('demo.doc.printed'), 'success') } }}
      />
      <DetailPage.Document
        side={
          <>
            <DetailPage.Card title={t('demo.doc.payment')}>
              <FactList
                items={[
                  { label: t('demo.doc.total'), value: money(total) },
                  { label: t('demo.doc.cash'), value: money(150000) },
                  { label: t('demo.doc.change'), value: money(150000 - total) },
                ]}
              />
            </DetailPage.Card>
            <DetailPage.Card title={t('demo.doc.info')}>
              <FactList items={[{ label: t('demo.doc.customer'), value: 'Siti Rahmawati' }]} />
            </DetailPage.Card>
          </>
        }
      >
        <DetailPage.Card title={t('demo.doc.items')} count={lines.length}>
          {lines.map((l) => (
            <Flex key={l.name} justify="space-between" gap="4" py="2" borderTopWidth="1px" borderColor="border" _first={{ borderTopWidth: '0' }}>
              <Text>
                {l.name} × {l.qty}
              </Text>
              <Text fontVariantNumeric="tabular-nums">{money(l.qty * l.price)}</Text>
            </Flex>
          ))}
        </DetailPage.Card>
      </DetailPage.Document>
    </DetailPage.Root>
  );
}
