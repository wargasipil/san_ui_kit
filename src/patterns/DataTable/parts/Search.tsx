import { Input, InputGroup } from '@chakra-ui/react';
import { icons } from '../../../icons';
import { useDataTable } from '../context';
import type { DataTableSearchProps } from '../types';

// Search is the search box; it renders nothing when Root has no search function.
export function Search({ placeholder }: DataTableSearchProps) {
  const { searchable, query, setQuery, texts, styles } = useDataTable();
  if (!searchable) return null;
  return (
    <InputGroup startElement={<icons.search size={16} />} css={styles.search}>
      <Input
        size="sm"
        type="search"
        value={query}
        placeholder={placeholder ?? texts.text('searchPlaceholder')}
        aria-label={texts.text('search')}
        onChange={(e) => setQuery(e.target.value)}
        data-testid="table-search"
      />
    </InputGroup>
  );
}
