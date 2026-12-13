import type { SystemStyleObject } from '@chakra-ui/react';

// The page around the parts: the warning bar's place, the body (tabs and
// content) and a tab's panel with its title.
export const bodyStyles = {
  warnings: { mb: '4' },
  body: {
    display: { base: 'block', md: 'grid' },
    gridTemplateColumns: { md: '12rem minmax(0, 1fr)', lg: '13rem minmax(0, 1fr)' },
    columnGap: { md: '6', lg: '8' },
  },
  content: { minW: '0' },
  panel: { minW: '0' },
  panelHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '3', mb: '3', minH: '8' },
  panelTitle: { m: '0', textStyle: 'lg', fontWeight: 'semibold', color: 'ink' },
  panelActions: { display: 'flex', alignItems: 'center', gap: '2' },
} satisfies Record<string, SystemStyleObject>;
