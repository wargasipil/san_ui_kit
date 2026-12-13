import { Button } from '@chakra-ui/react';
import { DetailPage, FactList, notify, useT } from '@wargasipil/san-ui-kit';
import { PrinterIcon } from 'lucide-react';
import { product } from '../data';
import type { ProductKey } from '../messages';

// LabelPanel is the Label & barcode tab: the label's facts and a print
// button (soft, since the header's Edit is the screen's one solid button).
export function LabelPanel() {
  const { t } = useT<ProductKey>();
  return (
    <DetailPage.Panel
      value="label"
      actions={
        <Button size="sm" variant="subtle" colorPalette="brand" onClick={() => notify(t('product.printing'), 'info')}>
          <PrinterIcon />
          {t('product.printBarcode')}
        </Button>
      }
    >
      <FactList
        align="start"
        items={[
          { id: 'barcode', label: t('product.facts.barcode'), value: product.barcode },
          { id: 'size', label: t('product.label.size'), value: t('product.label.sizeValue') },
          { id: 'shows', label: t('product.label.shows'), value: t('product.label.showsValue') },
          { id: 'printed', label: t('product.label.lastPrinted'), value: t('product.facts.today', { time: '08:15' }) },
        ]}
      />
    </DetailPage.Panel>
  );
}
