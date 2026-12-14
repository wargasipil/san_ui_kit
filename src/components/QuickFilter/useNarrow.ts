import { useMediaQuery } from '@chakra-ui/react';

// useNarrow is true below the md breakpoint (48em), where QuickFilter shows
// its status button. Rendered on a server (no window) it is false, so the
// markup is the chip row; in the browser it reads the screen at once, so a
// phone never flashes the chips first.
export function useNarrow(): boolean {
  const [wide] = useMediaQuery(['(min-width: 48em)'], { ssr: typeof window === 'undefined', fallback: [true] });
  return !wide;
}
