import { Stack, Text } from '@chakra-ui/react';
import { SearchInput, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import type { DemoKey } from '../demoMessages';

export default function SearchInputBasic() {
  const { t } = useT<DemoKey>();
  const [query, setQuery] = useState('');
  return (
    <Stack gap="2" maxW="sm">
      <SearchInput value={query} onValueChange={({ value }) => setQuery(value)} />
      <Text textStyle="sm" color="ink.muted">
        {query ? t('demo.search.searching', { q: query }) : t('demo.search.hint')}
      </Text>
    </Stack>
  );
}
