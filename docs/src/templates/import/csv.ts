// A tiny CSV reader and writer for the example. It knows commas, quoted
// cells ("Rp 7,000"), doubled quotes inside them and both line ends; it
// skips empty lines. An app with real files (Excel's .xlsx too) uses a real
// reader library instead: reading the file is the app's job, not the kit's.

// CsvTable is a file's header (trimmed, lower case) and its data rows with
// their line numbers in the file (the header is line 1).
export interface CsvTable {
  header: string[];
  rows: { line: number; cells: string[] }[];
}

// parseCsvLines splits the text into lines of cells, each with its line number.
function parseCsvLines(text: string): { line: number; cells: string[] }[] {
  const out: { line: number; cells: string[] }[] = [];
  let cells: string[] = [];
  let cell = '';
  let quoted = false;
  let line = 1;
  let start = 1;
  const end = () => {
    cells.push(cell);
    if (cells.some((c) => c.trim() !== '')) out.push({ line: start, cells });
    cells = [];
    cell = '';
    start = line;
  };
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else {
        if (ch === '\n') line++;
        cell += ch;
      }
    } else if (ch === '"') quoted = true;
    else if (ch === ',') {
      cells.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      line++;
      end();
    } else cell += ch;
  }
  if (cell !== '' || cells.length > 0) end();
  return out;
}

// parseCsv reads a CSV text: the first non-empty line is the header.
export function parseCsv(text: string): CsvTable {
  const [head, ...rows] = parseCsvLines(text.replace(/^\uFEFF/, ''));
  return {
    header: (head?.cells ?? []).map((c) => c.trim().toLowerCase()),
    rows: rows.map((r) => ({ line: r.line, cells: r.cells.map((c) => c.trim()) })),
  };
}

// csvCell quotes a cell when it holds a comma, a quote or a line break.
export function csvCell(value: string | number): string {
  const s = String(value);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

// toCsv writes a header and rows as CSV text, one line each.
export function toCsv(header: readonly string[], rows: readonly (readonly (string | number)[])[]): string {
  return [header, ...rows].map((r) => r.map(csvCell).join(',')).join('\n') + '\n';
}
