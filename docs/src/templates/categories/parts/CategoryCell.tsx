import { chakra, Stack } from '@chakra-ui/react';
import { SanIcon } from '@wargasipil/san-ui-kit';
import { FolderIcon, FolderOpenIcon, TagIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Category } from '../data';

export interface CategoryCellProps {
  c: Category;
  // open: the group is shown open (its folder opens too).
  open: boolean;
  // lines are the small muted lines under the name (on phones: the
  // description and the medicine count).
  lines?: readonly ReactNode[];
}

// CategoryCell leads a category's row and card: a group's folder (open while
// its sub-categories show) and its name in bold, or a sub-category's tag and
// its name. The tree's chevron and indent come from the DataTable.
export function CategoryCell({ c, open, lines = [] }: CategoryCellProps) {
  const group = c.parent === null;
  return (
    <chakra.span display="inline-flex" alignItems="center" gap="2" minW="0">
      <SanIcon icon={group ? (open ? FolderOpenIcon : FolderIcon) : TagIcon} size="sm" color="brand.fg" flexShrink={0} />
      <Stack as="span" gap="0" minW="0">
        <chakra.span color="ink" fontWeight={group ? 'semibold' : 'normal'} truncate>
          {c.name}
        </chakra.span>
        {lines.map((line, i) => (
          <chakra.span key={i} textStyle="xs" color="ink.muted" fontWeight="normal">
            {line}
          </chakra.span>
        ))}
      </Stack>
    </chakra.span>
  );
}
