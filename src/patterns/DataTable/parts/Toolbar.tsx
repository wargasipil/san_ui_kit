import { chakra } from '@chakra-ui/react';
import { useDataTable } from '../context';
import type { DataTablePartProps } from '../types';

// Toolbar is the row above the table.
export function Toolbar({ css, ...rest }: DataTablePartProps) {
  const { styles } = useDataTable();
  return <chakra.div css={[styles.toolbar, css]} {...rest} />;
}
