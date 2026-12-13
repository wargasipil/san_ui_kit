import type { HTMLChakraProps } from '@chakra-ui/react';
import type { Ref } from 'react';
import { withProvider } from './context';
import { SummarySparkline } from './parts/Sparkline';
import { SummaryTile } from './parts/Tile';

// SummaryTiles are the 2 to 4 tiles at the top of a detail page's summary
// tab, each answering one question people open the page for: a big number
// and one line of context (guidelines section 5, "Detail pages", rule 5).
//
//   <SummaryTiles.Root>
//     <SummaryTiles.Tile label="Stock ready" value="1,240" context="lasts about 41 days" />
//     <SummaryTiles.Tile label="Nearest expiry" value="10 Jan 2027" context="40 tablets" tone="warning" />
//     <SummaryTiles.Tile label="Sold in 30 days" value="912"
//       chart={<SummaryTiles.Sparkline values={perDay} label="Sold per day" />} />
//   </SummaryTiles.Root>
//
// Two tiles a row on phones, one row from `md` on. Its looks are the
// `sanSummaryTiles` slot recipe.

export interface SummaryTilesRootProps extends HTMLChakraProps<'div'> {
  ref?: Ref<HTMLDivElement>;
}

const SummaryTilesRoot = withProvider<HTMLDivElement, SummaryTilesRootProps>('div', 'root', {
  defaultProps: { 'data-testid': 'summary-tiles' },
});

export const SummaryTiles = {
  Root: SummaryTilesRoot,
  Tile: SummaryTile,
  Sparkline: SummarySparkline,
};
