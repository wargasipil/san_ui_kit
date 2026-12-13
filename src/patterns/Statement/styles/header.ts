import type { SystemStyleObject } from '@chakra-ui/react';

// The looks of StatementHeader (the `sanStatementHeader` recipe): the page
// title on the left, the period, compare, Final badge and the actions on
// the right (wrapping under the title on phones).
export const headerStyles = {
  root: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    columnGap: '6',
    rowGap: '4',
    mb: '4',
  },
  text: { minW: '0', flex: '1 1 16rem' },
  title: { textStyle: '2xl', fontWeight: 'semibold', color: 'ink', m: '0' },
  description: { color: 'ink.muted', textStyle: 'sm', mt: '1' },
  controls: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '2' },
  period: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '2' },
  picker: { w: { base: 'full', sm: '13rem' } },
  compare: { display: 'inline-flex', alignItems: 'center', minH: { base: '11', md: '9' }, px: '1' },
  final: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '1',
    px: '2',
    h: '6',
    rounded: 'full',
    textStyle: 'xs',
    fontWeight: 'semibold',
    bg: 'green.subtle',
    color: 'green.fg',
    '& svg': { boxSize: '3.5' },
  },
  // Phones (rule 7): the title with the Final badge (and the actions when
  // the app does not move them to its top bar), then one row with the period
  // button and the compare switch; the period's sheet holds the kinds.
  phoneTitle: { display: 'flex', alignItems: 'center', gap: '2', minW: '0', flex: '1', '& h1': { textStyle: 'xl' } },
  phoneRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '2', w: 'full' },
  periodButton: { minW: '0', h: '11', '& > span': { truncate: true } },
  phoneCompare: {
    display: 'inline-flex',
    alignItems: 'center',
    flexShrink: '0',
    h: '11',
    px: '3',
    borderWidth: '1px',
    borderColor: 'border',
    rounded: 'md',
  },
  sheetKinds: {
    mb: '4',
    '& [role=group]': { display: 'flex', w: 'full' },
    '& [role=group] > button': { flex: '1', h: '11' },
  },
} satisfies Record<string, SystemStyleObject>;

export type HeaderStyleSlot = keyof typeof headerStyles;
