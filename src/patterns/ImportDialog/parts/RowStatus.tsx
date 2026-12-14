import { chakra } from '@chakra-ui/react';
import type { ReactNode } from 'react';
import { StatusBadge } from '../../../components/StatusBadge';
import { icons } from '../../../icons';
import { useImportUi } from '../context';
import { isEmptyValue } from '../logic';
import type { ImportRow } from '../types';

// RowStatus is a checked row's status: a green "New" badge, a blue "Update"
// badge (or the row's own text, "Price change"), or for a wrong row a red
// alert icon with the reason.
export function ImportRowStatus({ row }: { row: ImportRow }) {
  const { styles, texts } = useImportUi();
  if (row.status === 'error') {
    return (
      <chakra.span css={styles.reason} data-testid="import-reason">
        <icons.failed aria-hidden />
        {row.reason}
      </chakra.span>
    );
  }
  const isNew = row.status === 'new';
  return (
    <StatusBadge
      size="sm"
      status={isNew ? 'passed' : 'info'}
      label={row.badge ?? texts.text(isNew ? 'statusNew' : 'statusUpdate')}
    />
  );
}

// cellText is a cell's value, or a dash for an empty one.
export function cellText(value: ReactNode): ReactNode {
  return isEmptyValue(value) ? '–' : value;
}
