import { chakra, type HTMLChakraProps } from '@chakra-ui/react';
import { type ReactNode, type Ref, useId } from 'react';
import { useDataTable } from '../context';

export interface DataTableFilterSheetSectionProps extends Omit<HTMLChakraProps<'div'>, 'title'> {
  // title names the block ("Period", "Payment"); it also names the group for screen readers.
  title: ReactNode;
  children?: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

// FilterSheetSection is a titled block inside DataTable.FilterSheet: a small
// uppercase title (like the menu's group headings) with the app's controls
// below it (period chips, a status filter).
export function FilterSheetSection({ title, children, css, ...rest }: DataTableFilterSheetSectionProps) {
  const { styles } = useDataTable();
  const id = useId();
  return (
    <chakra.div role="group" aria-labelledby={id} css={[styles.sheetSection, css]} {...rest}>
      <chakra.div id={id} css={styles.sheetSectionTitle}>
        {title}
      </chakra.div>
      {children}
    </chakra.div>
  );
}
