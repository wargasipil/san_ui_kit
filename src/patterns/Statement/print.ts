// Printing a statement with the browser (guidelines section 5, "Financial
// statements", rule 6): the app shows Statement.Print (the paper copy) and
// calls printStatement; the browser's print dialog then saves it as a PDF.
// Only the paper copy prints, in black on white, on A4 pages whose bottom
// margin carries "Draft" or "Final" on the left and "Page 1 of 2" on the
// right. No PDF library is needed.

// cssString quotes text for a CSS `content` value.
export function cssString(text: string): string {
  return `"${text.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, ' ')}"`;
}

// pageCounter turns "Page {page} of {pages}" into the CSS content
// `"Page " counter(page) " of " counter(pages)`.
export function pageCounter(template: string): string {
  return template
    .split(/(\{pages?\})/)
    .filter((part) => part !== '')
    .map((part) => (part === '{page}' ? 'counter(page)' : part === '{pages}' ? 'counter(pages)' : cssString(part)))
    .join(' ');
}

export interface PrintCssOptions {
  // status is the footer's mark: "Draft" or "Final".
  status: string;
  // pageOf is the page number's text with {page} and {pages}.
  pageOf: string;
}

// The attribute printStatement puts on the paper copy while printing.
export const PRINT_TARGET = 'data-san-print-target';

// printCss is the style sheet that prints only the paper copy. Paper has no
// fold chevrons and no dotted amount links, even from a statement that was
// not drawn as a still copy.
export function printCss({ status, pageOf }: PrintCssOptions): string {
  const target = `[${PRINT_TARGET}]`;
  return `@page {
  size: A4;
  margin: 16mm 14mm 18mm;
  @bottom-left { content: ${cssString(status)}; font: 9pt sans-serif; color: #555; }
  @bottom-right { content: ${pageCounter(pageOf)}; font: 9pt sans-serif; color: #555; }
}
@media print {
  html, body { background: #fff !important; }
  body * { visibility: hidden !important; }
  ${target}, ${target} * { visibility: visible !important; color: #000 !important; background: transparent !important; }
  ${target} * { border-color: #000 !important; }
  ${target} { position: absolute !important; inset: 0 auto auto 0 !important; width: 100% !important; }
  ${target} [data-statement-fold] svg, ${target} button svg { display: none !important; }
  ${target} button { text-decoration: none !important; cursor: auto !important; }
}`;
}

// printStatement prints `target` (the element of Statement.Print) with the
// browser's print dialog, then removes its style sheet again.
export function printStatement(target: HTMLElement, options: PrintCssOptions): void {
  const style = document.createElement('style');
  style.setAttribute('data-san-print-style', '');
  style.textContent = printCss(options);
  document.head.appendChild(style);
  target.setAttribute(PRINT_TARGET, '');
  const done = () => {
    style.remove();
    target.removeAttribute(PRINT_TARGET);
    window.removeEventListener('afterprint', done);
  };
  window.addEventListener('afterprint', done);
  window.print();
  // Browsers without afterprint return from print() when the dialog closes.
  if (!('onafterprint' in window)) done();
}
