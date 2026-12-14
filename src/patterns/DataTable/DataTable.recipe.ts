import { defineSlotRecipe } from '@chakra-ui/react';
import { cardSlots, cardStyles } from './styles/cards';
import { sheetSlots, sheetStyles } from './styles/sheet';

// The looks of DataTable and SortHeader, registered in the kit's system as
// `sanDataTable`. The table, inputs, buttons, checkboxes and pagination are
// Chakra's own; this recipe arranges them and sets their palettes.
export const dataTableRecipe = defineSlotRecipe({
  className: 'san-data-table',
  slots: [
    'root',
    'toolbar',
    'search',
    'actions',
    'selectionCount',
    'deleteButton',
    'scrollArea',
    'table',
    'headerRow',
    'groupCell',
    'columnHeader',
    'checkboxCell',
    'checkbox',
    'pagination',
    'range',
    'sortButton',
    'sortIcon',
    'treeCell',
    'treeContent',
    'treeToggle',
    'treeSpacer',
    'bulkBar',
    ...cardSlots,
    ...sheetSlots,
  ],
  base: {
    // On a page (surface 'card', the table view) the root is one white card
    // around the toolbar, chips, table and pagination (guidelines section 6,
    // rule 1). The row cards of phones sit on the page, with no card around.
    root: {
      display: 'flex',
      flexDirection: 'column',
      gap: '3',
      minW: '0',
      '&[data-surface=card][data-view=table]': {
        bg: 'surface',
        borderWidth: '1px',
        borderColor: 'border',
        rounded: 'lg',
        p: '3.5',
      },
    },
    toolbar: { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '2' },
    search: { flex: '1', minW: '12rem', maxW: 'sm', mdDown: { maxW: 'none', '& input': { h: '11' } } },
    actions: { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '2', ms: 'auto' },
    selectionCount: { textStyle: 'sm', color: 'ink.muted' },
    deleteButton: { colorPalette: 'red' },
    // The table is open (guidelines, Data and actions, rule 1): no border of
    // its own, rows divided by thin lines on whatever is behind it. In the
    // card it reaches the card's sides (row lines and hover run edge to
    // edge) and its first and last cells take the card's padding, so the
    // first column lines up with the toolbar.
    scrollArea: {
      borderWidth: '0',
      rounded: 'none',
      bg: 'transparent',
      '[data-surface=card][data-view=table] &': {
        mx: '-3.5',
        w: 'auto',
        maxW: 'none',
        // The card's own border closes a table that ends the card (no pagination).
        '&:last-child tbody > tr:last-of-type > td': { borderBottomWidth: '0' },
      },
    },
    table: {
      fontVariantNumeric: 'tabular-nums',
      bg: 'transparent',
      '& tr': { bg: 'transparent' },
      '& :is(td, th)': { borderColor: 'border' },
      '[data-surface=card][data-view=table] &': {
        '& :is(td, th):first-of-type': { ps: '3.5' },
        '& :is(td, th):last-of-type': { pe: '3.5' },
      },
    },
    headerRow: { bg: 'transparent' },
    // Small uppercase headings in the muted colour, no filled header row.
    // SortHeader uses it too, so a custom table with sortable headers matches.
    columnHeader: {
      textStyle: 'xs',
      fontWeight: 'semibold',
      textTransform: 'uppercase',
      letterSpacing: 'wider',
      color: 'ink.muted',
      whiteSpace: 'nowrap',
    },
    // A group heading row (DataTable's `groups`): small uppercase text in the
    // muted colour, with room above it, like the column headings.
    groupCell: {
      textStyle: 'xs',
      fontWeight: 'semibold',
      textTransform: 'uppercase',
      letterSpacing: 'wider',
      color: 'ink.muted',
      pt: '5',
      pb: '2',
    },
    checkboxCell: { w: '10' },
    checkbox: { colorPalette: 'brand' },
    pagination: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '2' },
    range: { textStyle: 'sm', color: 'ink.muted' },
    sortButton: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '1',
      font: 'inherit',
      textTransform: 'inherit',
      letterSpacing: 'inherit',
      color: 'inherit',
      cursor: 'pointer',
      userSelect: 'none',
      rounded: 'sm',
      focusRing: 'outside',
      _hover: { color: 'ink' },
      '&[data-active]': { color: 'brand.fg' },
      '&[data-end]': { flexDirection: 'row-reverse' },
    },
    sortIcon: { boxSize: '3.5', flexShrink: 0, opacity: 0.4, '&[data-active]': { opacity: 1 } },

    ...cardStyles,
    ...sheetStyles,

    // Tree rows (DataTable's `tree`): the first cell is indented one step
    // (1.5rem) per level; the chevron, or an empty box of its size, comes
    // first, so names line up. It points right when closed, down when open.
    treeCell: {
      display: 'flex',
      alignItems: 'center',
      gap: '1',
      minW: '0',
      ps: 'calc(var(--san-tree-depth, 0) * 1.5rem)',
    },
    treeContent: { flex: '1', minW: '0' },
    treeToggle: {
      flexShrink: 0,
      color: 'ink.muted',
      '& svg': { boxSize: '4', transition: 'transform', transitionDuration: 'fast', _motionReduce: { transition: 'none' } },
      '&[data-open] svg': { transform: 'rotate(90deg)' },
      '&[data-touch]': { boxSize: '11', minW: '11', ms: '-2', '& svg': { boxSize: '5' } },
      // Chakra's ghost button fills itself while aria-expanded; the chevron's turn says it already.
      _expanded: { bg: 'transparent' },
      _hover: { bg: 'bg.muted', color: 'ink' },
    },
    treeSpacer: { display: 'inline-block', flexShrink: 0, boxSize: '6', '&[data-touch]': { boxSize: '11', ms: '-2' } },
    bulkBar: {
      position: 'sticky',
      bottom: 'calc(var(--san-bottom-bar-height, 0px) + 0.5rem)',
      zIndex: 'docked',
      display: 'flex',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '2',
      p: '2',
      ps: '3',
      bg: 'surface',
      borderWidth: '1px',
      borderColor: 'border',
      rounded: 'lg',
      shadow: 'md',
      '& > :last-child': { ms: 'auto' },
    },
  },
  variants: {
    size: {
      sm: {},
      md: {},
      lg: {},
    },
  },
  defaultVariants: { size: 'sm' },
});
