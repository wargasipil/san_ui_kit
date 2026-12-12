// The value of a CodeInput is one string ("482915"); the boxes hold one digit
// each. These helpers turn one into the other, without React.

// codeDigits splits a code into `count` boxes: it keeps digits only (spaces
// and dashes of a pasted "482 915" go), cuts what does not fit and leaves
// the rest empty.
export function codeDigits(value: string | undefined, count: number): string[] {
  const digits = (value ?? '').replace(/\D/g, '').slice(0, count).split('');
  return Array.from({ length: count }, (_, i) => digits[i] ?? '');
}

// digitBoxes cleans the boxes as the user left them: a box holding anything
// but one digit is emptied, and the list has exactly `count` boxes. Unlike
// codeDigits it keeps the places of empty boxes in the middle.
export function digitBoxes(boxes: readonly string[], count: number): string[] {
  return Array.from({ length: count }, (_, i) => (/^\d$/.test(boxes[i] ?? '') ? boxes[i] : ''));
}

// codeValue joins the boxes back into the code ("" for empty boxes).
export function codeValue(boxes: readonly string[]): string {
  return boxes.join('');
}

// isCodeComplete says whether every box holds a digit.
export function isCodeComplete(value: string | undefined, count: number): boolean {
  return new RegExp(`^\\d{${count}}$`).test(value ?? '');
}
