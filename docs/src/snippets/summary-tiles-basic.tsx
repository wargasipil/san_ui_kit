import { SummaryTiles, useT } from '@wargasipil/san-ui-kit';
import type { DemoKey } from '../demoMessages';

const perDay = [
  28, 31, 25, 30, 34, 29, 27, 33, 30, 26, 32, 35, 28, 30, 29, 31, 27, 34, 33, 30, 28, 32, 29, 31, 30, 27, 33, 35,
];

export default function SummaryTilesBasic() {
  const { t } = useT<DemoKey>();
  return (
    <SummaryTiles.Root w="full">
      <SummaryTiles.Tile label={t('demo.tiles.stock')} value="1.240" context={t('demo.tiles.stockContext')} />
      <SummaryTiles.Tile
        label={t('demo.tiles.expiry')}
        value="10 Jan 2027"
        context={t('demo.tiles.expiryContext')}
        tone="danger"
      />
      <SummaryTiles.Tile label={t('demo.tiles.margin')} value="35%" context={t('demo.tiles.marginContext')} />
      <SummaryTiles.Tile
        label={t('demo.tiles.sold')}
        value="912"
        context={t('demo.tiles.soldContext')}
        chart={<SummaryTiles.Sparkline values={perDay} label={t('demo.tiles.soldChart')} />}
      />
    </SummaryTiles.Root>
  );
}
