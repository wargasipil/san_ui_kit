import { notify, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import { exampleHref } from '../../shared/links';
import { today } from '../../shared/selling/data';
import { Cashier } from '../../shared/selling/parts/Cashier';
import { startPrescriptions } from '../../shared/selling/prescriptions';
import { type Sale, saleNo, saleTotal, startSales, takings } from '../../shared/selling/sales';
import type { PosKey } from './messages';

// The cashier (guidelines section 5, "Work modes"): a full-screen mode with
// its own slim bar and no sidebar, made for the keyboard and the barcode
// scanner. It opens with the sale of the mockup in the cart: Siti
// Rahmawati, allergic to penicillin, buys Paracetamol, Amoxicillin (needs a
// prescription) and Vitamin C (one more for the bulk price). Finished sales
// add to the day's takings in the bar. Leave cashier goes back to the page
// it came from in an app; here its toast offers the Orders example.
const sales = startSales();
const prescriptions = startPrescriptions();
const day = takings(sales.filter((s) => s.date.day === today.day));

export default function PosPage() {
  const { t } = useT<PosKey>();
  const [made, setMade] = useState<Sale[]>([]);

  return (
    <Cashier
      start={{
        customer: 'P-001',
        lines: [
          { sku: 'PCT-500', qty: 3 },
          { sku: 'AMX-500', qty: 1 },
          { sku: 'VTC-500', qty: 2 },
        ],
      }}
      prescriptions={prescriptions}
      today={{ total: day.total + made.reduce((sum, s) => sum + saleTotal(s), 0), count: day.count + made.length }}
      nextNo={() => saleNo(195 + made.length)}
      onDone={(sale) => setMade((m) => [...m, sale])}
      onExit={() =>
        notify(t('pos.left'), 'info', t('pos.leftHint'), {
          label: t('pos.open'),
          onClick: () => {
            location.hash = exampleHref('orders', {});
          },
        })
      }
    />
  );
}
