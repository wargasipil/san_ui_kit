import { Box, Button, HStack, SimpleGrid, Stack } from '@chakra-ui/react';
import { LoadingArea, SanSkeleton, Stat, useLoadingState, useT } from '@wargasipil/san-ui-kit';
import { useEffect, useState } from 'react';
import { sleep } from '../data';
import type { DemoKey } from '../demoMessages';

// An app page builds its own skeleton from SanSkeleton (lines, circles,
// blocks, pills) inside a LoadingArea; kit parts such as Stat take `loading`.
// useLoadingState gives the timing: nothing for a load under 0.3 s, at least
// 0.4 s once shown, the slow line after 10 s.
export default function LoadingSkeletons() {
  const { t } = useT<DemoKey>();
  const [loading, setLoading] = useState(true);
  const load = useLoadingState(loading);
  const reload = async () => {
    setLoading(true);
    await sleep(1500); // the request to the server
    setLoading(false);
  };
  // Load once when the page opens.
  useEffect(() => {
    void reload();
  }, []);
  return (
    <Stack gap="4">
      <Button size="sm" variant="outline" alignSelf="flex-start" onClick={reload} disabled={loading}>
        {loading ? t('loading.label') : t('demo.reload')}
      </Button>
      <SimpleGrid columns={{ base: 1, sm: 3 }} gap="3">
        <Stat label={t('demo.stat.runsToday')} value="1,284" delta="+12%" trend="up" loading={loading} />
        <Stat label={t('status.failed')} value="7" delta="-2" trend="down" goodWhen="down" loading={loading} />
        <Stat label={t('demo.table.cost')} value="Rp 48.200" loading={loading} />
      </SimpleGrid>
      {load.show ? (
        <LoadingArea slow={load.slow}>
          <HStack gap="3">
            <SanSkeleton shape="circle" />
            <Box flex="1">
              <SanSkeleton w="40%" />
              <SanSkeleton w="25%" textStyle="xs" />
            </Box>
          </HStack>
          <SanSkeleton lines={3} />
          <SanSkeleton shape="block" h="24" />
        </LoadingArea>
      ) : (
        !loading && <Box textStyle="sm">{t('demo.loading.content')}</Box>
      )}
    </Stack>
  );
}
