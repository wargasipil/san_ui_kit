import { Button, useBreakpointValue } from '@chakra-ui/react';
import { DetailPage, FactList, formatShortDate, SummaryTiles, useT } from '@wargasipil/san-ui-kit';
import type { Category } from '../data';
import type { CatKey } from '../messages';
import type { MedicineStats } from '../tree';

export interface SummaryPanelProps {
  c: Category;
  // parent is the group a sub-category sits under.
  parent?: Category;
  stats: MedicineStats;
  onOpenParent(id: string): void;
}

// SummaryPanel is the first tab (guidelines section 5, "Detail pages", rule
// 5): how many medicines the category holds and how many have stock, what
// sold in the last 30 days, how many run low (amber), then the plain facts.
// Phones show the first two tiles.
export function SummaryPanel({ c, parent, stats, onOpenParent }: SummaryPanelProps) {
  const { t, lang } = useT<CatKey>();
  const phone = useBreakpointValue({ base: true, md: false }, { ssr: false }) ?? false;
  const number = (v: number) => v.toLocaleString(lang === 'id' ? 'id-ID' : 'en-US');

  return (
    <DetailPage.Panel value="summary">
      <SummaryTiles.Root mb="4">
        <SummaryTiles.Tile
          label={t('cat.tile.medicines')}
          value={number(stats.count)}
          context={t('cat.tile.inStock', { n: number(stats.inStock) })}
        />
        <SummaryTiles.Tile
          label={t('cat.tile.sold')}
          value={number(stats.sold30)}
          unit={t('cat.tile.units')}
          context={t('cat.tile.soldContext')}
        />
        {!phone && (
          <SummaryTiles.Tile
            label={t('cat.tile.low')}
            value={number(stats.low)}
            tone={stats.low > 0 ? 'warning' : undefined}
            context={stats.low > 0 ? t('cat.tile.lowContext', { n: stats.out }) : t('cat.tile.lowNone')}
          />
        )}
      </SummaryTiles.Root>
      <FactList
        align="start"
        items={[
          { id: 'name', label: t('cat.fact.name'), value: c.name },
          {
            id: 'parent',
            label: t('cat.fact.parent'),
            value: parent ? (
              <Button variant="plain" color="brand.fg" p="0" h="auto" onClick={() => onOpenParent(parent.id)}>
                {parent.name}
              </Button>
            ) : (
              t('cat.fact.noParent')
            ),
          },
          { id: 'note', label: t('cat.fact.note'), value: c.note || t('cat.none') },
          { id: 'rule', label: t('cat.fact.rule'), value: c.rx ? t('cat.fact.rxYes') : t('cat.fact.rxNo') },
          {
            id: 'added',
            label: t('cat.fact.added'),
            value: t('cat.fact.addedBy', { date: formatShortDate(c.added, lang), who: c.addedBy }),
          },
        ]}
      />
    </DetailPage.Panel>
  );
}
