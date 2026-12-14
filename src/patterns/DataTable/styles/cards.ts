import type { SystemStyleObject } from '@chakra-ui/react';

// The slots of DataTable's cards (phones), joined in DataTable.recipe.ts: one
// card per row; touch targets at least 44 px.
export const cardStyles = {
  sortMenuButton: { ms: 'auto', minH: '11' },
  cards: { display: 'flex', flexDirection: 'column', gap: '2', minW: '0' },
  cardsBar: { display: 'flex', alignItems: 'center', gap: '2', minH: '11', px: '1' },
  selectPageLabel: { textStyle: 'sm', color: 'ink.muted' },
  cardsState: { borderWidth: '1px', borderColor: 'border', rounded: 'lg', bg: 'surface' },
  cardList: { display: 'flex', flexDirection: 'column', gap: '2', listStyleType: 'none', m: '0', p: '0' },
  card: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: '3',
    rowGap: '2',
    minH: '14',
    px: '3',
    py: '2.5',
    bg: 'surface',
    borderWidth: '1px',
    borderColor: 'border',
    rounded: 'lg',
    fontVariantNumeric: 'tabular-nums',
    '&[data-clickable]': { cursor: 'pointer', _hover: { bg: 'bg.muted' } },
    '&[data-selected]': { borderColor: 'brand.emphasized', bg: 'brand.subtle' },
    '&[data-value]': { alignItems: 'flex-start' }, // the title line lines up with the main number
    // A tree's card (DataTable's `tree`): indented one step per level, with
    // a thin rail per level in the space on its left, running through the gaps.
    '&[data-tree]': {
      position: 'relative',
      ms: 'calc(var(--san-tree-depth, 0) * 1rem)',
      _before: {
        content: '""',
        position: 'absolute',
        insetInlineEnd: '100%',
        top: '-2',
        bottom: '0',
        w: 'calc(var(--san-tree-depth, 0) * 1rem)',
        backgroundImage: `repeating-linear-gradient(to right, transparent 0 0.4375rem,
          var(--chakra-colors-border-emphasized) 0.4375rem 0.5625rem, transparent 0.5625rem 1rem)`,
      },
    },
  },
  cardCheck: { display: 'flex', alignItems: 'center', justifyContent: 'center', boxSize: '11', ms: '-2', flexShrink: 0 },
  cardMain: { display: 'flex', flexDirection: 'column', gap: '0.5', flex: '1', minW: '0' },
  cardTitle: { textStyle: 'sm', fontWeight: 'medium', color: 'ink', truncate: true },
  cardMeta: { display: 'flex', flexWrap: 'wrap', columnGap: '3', rowGap: '0', textStyle: 'xs', color: 'ink' },
  cardMetaLabel: { color: 'ink.muted' },
  cardGroup: {
    textStyle: 'xs',
    fontWeight: 'semibold',
    textTransform: 'uppercase',
    letterSpacing: 'wider',
    color: 'ink.muted',
    pt: '3',
    px: '1',
    '&:first-of-type': { pt: '1' },
  },
  cardBadges: { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '1', flexShrink: 0 },
  // The row's main number at the end of the title line; its main action in a full-width row (44 px targets).
  cardValue: { textStyle: 'sm', fontWeight: 'semibold', color: 'ink', whiteSpace: 'nowrap' },
  cardActions: { display: 'flex', gap: '2', flexBasis: '100%', '& > *': { flex: '1 1 0', minW: '0', minH: '11' } },
} satisfies Record<string, SystemStyleObject>;

export const cardSlots = Object.keys(cardStyles) as (keyof typeof cardStyles)[];
