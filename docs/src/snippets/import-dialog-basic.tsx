import { Button } from '@chakra-ui/react';
import { type ImportColumn, ImportDialog, type ImportRow, notify, useT } from '@wargasipil/san-ui-kit';
import { useRef, useState } from 'react';
import type { DemoKey } from '../demoMessages';

// The app reads and checks the file; the dialog shows the rows and the app
// saves them on Import. This demo reads a small CSV with a naive split (an app
// uses a real CSV or Excel reader) and knows two SKUs already, so those rows
// become updates.
const known: Record<string, number> = { 'PCT-500': 4500, 'AMX-500': 9000 };
const sample = ['sku,name,unit,price', 'PCT-500,Paracetamol 500 mg,strip,5000', 'AMX-500,Amoxicillin 500 mg,strip,9000',
  'VTC-100,Vitamin C 100 mg,bottle,25000', 'ORS-200,Oral rehydration salts,sachet,abc', ',Antacid tablets,strip,8000'].join('\n');

export default function ImportDialogBasic() {
  const { t } = useT<DemoKey>();
  const [open, setOpen] = useState(false);
  const wrong = useRef(0);
  const columns: ImportColumn[] = [
    { key: 'sku', label: t('demo.import.colSku'), mono: true, card: 'meta' },
    { key: 'name', label: t('demo.import.colName'), card: 'title' },
    { key: 'price', label: t('demo.import.colPrice'), numeric: true },
  ];

  const check = async (file: File) => {
    if (!file.name.toLowerCase().endsWith('.csv')) throw new Error(t('demo.import.csvOnly'));
    const lines = (await file.text()).split(/\r?\n/).filter((l) => l.trim() !== '');
    const rows: ImportRow[] = lines.slice(1).map((line, i) => {
      const [sku = '', name = '', , price = ''] = line.split(',').map((c) => c.trim());
      const values = { sku, name, price };
      if (sku === '') return { line: i + 2, status: 'error', reason: t('demo.import.noSku'), values };
      if (!/^\d+$/.test(price)) return { line: i + 2, status: 'error', reason: t('demo.import.badPrice'), values };
      if (!(sku in known)) return { line: i + 2, status: 'new', values };
      const changed = known[sku] !== Number(price);
      return { line: i + 2, status: 'update', badge: changed ? t('demo.import.priceChange') : undefined, values };
    });
    wrong.current = rows.filter((r) => r.status === 'error').length;
    return { fileName: file.name, rows };
  };

  return (
    <>
      <Button size="sm" colorPalette="brand" onClick={() => setOpen(true)}>
        {t('demo.import.open')}
      </Button>
      <ImportDialog
        open={open}
        onOpenChange={(d) => setOpen(d.open)}
        title={t('demo.import.title')}
        accept=".csv"
        acceptLabel={t('demo.import.accept')}
        required={['sku', 'name', 'unit', 'price']}
        optional={['barcode']}
        sample={{ label: t('demo.import.sample'), onPick: () => new File([sample], 'medicines.csv', { type: 'text/csv' }) }}
        onFile={check}
        columns={columns}
        noun={{ one: t('demo.import.one'), other: t('demo.import.other') }}
        matchKey="SKU"
        onImport={async (rows) => {
          // The app saves the rows on its server here.
          await new Promise((resolve) => setTimeout(resolve, 600));
          const created = rows.filter((r) => r.status === 'new').length;
          const updated = rows.length - created;
          notify(t('demo.import.imported', { created, updated }), 'success');
          return { created, updated, skipped: wrong.current };
        }}
        doneAction={{ label: t('demo.import.view'), onClick: () => undefined }}
      />
    </>
  );
}
