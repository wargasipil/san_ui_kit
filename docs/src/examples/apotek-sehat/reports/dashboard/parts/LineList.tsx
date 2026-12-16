import { chakra } from '@chakra-ui/react';

export interface Line {
  id: string;
  label: string;
  value: string;
  // href makes the line a link to its page.
  href?: string;
  // spoken replaces what a screen reader says for the line.
  spoken?: string;
}

export interface LineListProps {
  lines: readonly Line[];
  // quiet shows the value small and muted (a time) instead of bold.
  quiet?: boolean;
  testId?: string;
}

// LineList is a short list of a dashboard card: a label at the left and its
// number at the right, a line between rows (best sellers, per cashier,
// recent activity).
export function LineList({ lines, quiet = false, testId }: LineListProps) {
  return (
    <chakra.ul listStyleType="none" m="0" p="0" data-testid={testId}>
      {lines.map((line, i) => {
        const Row = line.href ? chakra.a : chakra.div;
        return (
          <chakra.li key={line.id} borderTopWidth={i === 0 ? '0' : '1px'} borderColor="border">
            <Row
              href={line.href}
              aria-label={line.spoken}
              display="flex"
              alignItems="baseline"
              gap="3"
              py="2"
              textStyle="sm"
              color="ink"
              _hover={line.href ? { bg: 'bg.muted' } : undefined}
            >
              <chakra.span flex="1" minW="0" truncate>
                {line.label}
              </chakra.span>
              <chakra.span
                flexShrink="0"
                fontVariantNumeric="tabular-nums"
                fontWeight={quiet ? 'normal' : 'semibold'}
                textStyle={quiet ? 'xs' : undefined}
                color={quiet ? 'ink.muted' : undefined}
              >
                {line.value}
              </chakra.span>
            </Row>
          </chakra.li>
        );
      })}
    </chakra.ul>
  );
}
