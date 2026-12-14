import { Badge } from '@chakra-ui/react';

// MainBadge marks the main warehouse (the one sales take stock from first) in
// the brand's soft colour, next to its name.
export function MainBadge({ label }: { label: string }) {
  return (
    <Badge size="sm" colorPalette="brand" variant="subtle" flexShrink={0} data-testid="main-badge">
      {label}
    </Badge>
  );
}
