import { chakra, useBreakpointValue } from '@chakra-ui/react';
import { DetailPage, FactList, SummaryTiles, useT } from '@wargasipil/san-ui-kit';
import { countsOf, lastRestockOf, type Manufacturer } from '../data';
import { dateText, number } from '../format';
import type { MfKey } from '../messages';

// SummaryPanel is the first tab (guidelines section 5, "Detail pages", rule
// 5): tiles that answer what people open a manufacturer for (how many of its
// medicines the shop sells, how many are in stock, the last restock), then
// the plain facts. Phones show the first two tiles, with shorter labels.
export function SummaryPanel({ m }: { m: Manufacturer }) {
  const { t, lang } = useT<MfKey>();
  const phone = useBreakpointValue({ base: true, md: false }, { ssr: false }) ?? false;
  const c = countsOf(m);
  const restock = lastRestockOf(m);
  const short = (long: MfKey, brief: MfKey) => t(phone ? brief : long);

  return (
    <DetailPage.Panel value="summary">
      <SummaryTiles.Root mb="4">
        <SummaryTiles.Tile
          label={short('mf.tile.medicines', 'mf.tile.medicinesShort')}
          value={number(c.total, lang)}
          context={
            phone
              ? t('mf.tile.medicinesContextShort', { active: c.active })
              : t('mf.tile.medicinesContext', { active: c.active, archived: c.archived })
          }
        />
        <SummaryTiles.Tile
          label={short('mf.tile.inStock', 'mf.tile.inStockShort')}
          value={number(c.inStock, lang)}
          context={t(phone ? 'mf.tile.inStockContextShort' : 'mf.tile.inStockContext', { n: c.low })}
        />
        {!phone && (
          <SummaryTiles.Tile
            label={t('mf.tile.restock')}
            value={restock ? dateText(restock.date, lang) : t('mf.tile.noRestock')}
            context={
              restock
                ? t('mf.tile.restockContext', {
                    product: restock.product,
                    qty: number(restock.qty, lang),
                    unit: t(`mf.unit.${restock.unit}`),
                  })
                : t('mf.tile.noRestockContext')
            }
          />
        )}
      </SummaryTiles.Root>
      <FactList
        align="start"
        items={[
          { id: 'code', label: t('mf.fact.code'), value: <chakra.span fontFamily="mono">{m.code}</chakra.span> },
          { id: 'phone', label: t('mf.fact.phone'), value: m.phone || t('mf.fact.none') },
          { id: 'email', label: t('mf.fact.email'), value: m.email || t('mf.fact.none') },
          { id: 'address', label: t('mf.fact.address'), value: m.address || t('mf.fact.none') },
          { id: 'note', label: t('mf.fact.note'), value: m.note || t('mf.fact.none') },
          {
            id: 'added',
            label: t('mf.fact.added'),
            value: t('mf.fact.addedBy', { date: dateText(m.added, lang), who: m.addedBy ?? t('mf.who.owner') }),
          },
        ]}
      />
    </DetailPage.Panel>
  );
}
