import { chakra } from '@chakra-ui/react';
import { useDataTable } from '../context';
import type { DataTablePartProps } from '../types';

// Actions groups buttons at the right end of the toolbar.
export function Actions({ css, ...rest }: DataTablePartProps) {
  const { styles } = useDataTable();
  return <chakra.div css={[styles.actions, css]} {...rest} />;
}
