import { Text } from '@chakra-ui/react';
import { DetailPage, FactList, StatusBadge } from '@wargasipil/san-ui-kit';
import { ReceiptTextIcon } from 'lucide-react';

// DocumentDemo is a sale's page for the DetailPage stories: a document, one
// page without tabs (Detail pages rule 2): the header, the lines in a card on
// the left, the payment and the info on the right. Made-up values.

const lines = [
  { name: 'Paracetamol 500 mg', qty: '3 strips × Rp 4,500', total: 'Rp 13,500' },
  { name: 'Amoxicillin 500 mg', qty: '1 strip × Rp 25,000', total: 'Rp 25,000' },
  { name: 'Vitamin C 500 mg', qty: '2 bottles × Rp 32,000', total: 'Rp 64,000' },
];

export function DocumentDemo() {
  return (
    <DetailPage.Root tabs={[]}>
      <DetailPage.Header
        back={{ label: 'Orders' }}
        media={<ReceiptTextIcon />}
        title="S-2612-0194"
        status={<StatusBadge status="passed" label="Done" />}
        subtitle="14 Dec 2026 19:20 · Cashier Dewi"
        actions={{ main: { value: 'print', label: 'Print receipt' } }}
      />
      <DetailPage.Document
        side={
          <>
            <DetailPage.Card title="Payment">
              <FactList items={[{ label: 'Total', value: 'Rp 102,500' }, { label: 'Paid in cash', value: 'Rp 150,000' }]} />
            </DetailPage.Card>
            <DetailPage.Card title="Information">
              <FactList items={[{ label: 'Customer', value: 'Siti Rahma' }]} />
            </DetailPage.Card>
          </>
        }
      >
        <DetailPage.Card title="Items" count="3" data-testid="card-items">
          {lines.map((l) => (
            <Text key={l.name} textStyle="sm" py="2">
              {l.name} · {l.qty} · {l.total}
            </Text>
          ))}
        </DetailPage.Card>
      </DetailPage.Document>
    </DetailPage.Root>
  );
}
