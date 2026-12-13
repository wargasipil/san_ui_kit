// Scroll logic of DetailPage, kept pure for the unit tests.

// compactShown says whether the one-line header shows (guidelines section 5,
// "Detail pages", rule 4): once the full header's bottom edge has gone under
// the line where the compact header sticks (the top bar's lower edge).
export function compactShown(headerBottom: number, stickyTop: number): boolean {
  return headerBottom <= stickyTop;
}

export interface Span {
  // start is the left edge (a chip's offsetLeft, a row's scrollLeft).
  start: number;
  // size is the width.
  size: number;
}

// chipScrollLeft is where the chip row scrolls so the selected chip is in
// view with `margin` pixels around it (rule 9), or null when it is in view
// already. row is the row's scrollLeft and visible width; chip its
// offsetLeft and width inside the row.
export function chipScrollLeft(row: Span, chip: Span, margin = 16): number | null {
  const left = chip.start - margin;
  const right = chip.start + chip.size + margin;
  if (left < row.start) return Math.max(0, left);
  if (right > row.start + row.size) {
    // A chip wider than the row lines up with its start.
    return Math.max(0, chip.size + margin * 2 > row.size ? left : right - row.size);
  }
  return null;
}
