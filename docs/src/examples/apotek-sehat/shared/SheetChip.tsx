import { Button, type ButtonProps } from '@chakra-ui/react';

export interface SheetChipProps extends Omit<ButtonProps, 'onChange'> {
  // on shows the chip pressed (brand, subtle); off is an outline chip.
  on: boolean;
  onChange(on: boolean): void;
}

// SheetChip is one on/off choice inside a list's phone filter sheet
// (DataTable.FilterSheetSection): a 44 px chip with aria-pressed, the same
// look as SheetChoices (its pick-one sibling). A tap applies at once, as the
// sheet has no Apply step.
export function SheetChip({ on, onChange, children, ...rest }: SheetChipProps) {
  return (
    <Button
      size="sm"
      minH="11"
      rounded="full"
      variant={on ? 'subtle' : 'outline'}
      colorPalette={on ? 'brand' : 'gray'}
      aria-pressed={on}
      onClick={() => onChange(!on)}
      {...rest}
    >
      {children}
    </Button>
  );
}
