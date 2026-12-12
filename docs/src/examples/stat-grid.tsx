import { SimpleGrid } from '@chakra-ui/react';
import { Stat } from '@wargasipil/san-ui-kit';

export default function StatGrid() {
  return (
    <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} gap="4">
      <Stat label="Runs today" value="1,284" delta="+12.5%" trend="up" />
      {/* Fewer failures is good: goodWhen="down" paints the drop green. */}
      <Stat label="Failed" value="7" delta="-3" trend="down" goodWhen="down" />
      <Stat label="Median duration" value="1.42" unit="s" delta="0%" trend="flat" />
      <Stat label="Cost" value="48.2" unit="M IDR" delta="+9%" trend="up" goodWhen="down" help="vs. last week" />
    </SimpleGrid>
  );
}
