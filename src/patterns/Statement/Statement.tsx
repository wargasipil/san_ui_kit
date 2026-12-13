import { StatementCheckLine } from './parts/CheckLine';
import { StatementColumns } from './parts/Columns';
import { StatementGroup } from './parts/Group';
import { StatementHeading } from './parts/Heading';
import { StatementLine } from './parts/Line';
import { StatementModelView } from './parts/ModelView';
import { StatementPrint } from './parts/Print';
import { StatementRoot } from './parts/Root';
import { StatementSection } from './parts/Section';
import { StatementSubtotal } from './parts/Subtotal';
import { StatementTotal } from './parts/Total';

// Statement is a financial statement (balance sheet, profit and loss, cash
// flow, changes in equity) as a business keeps and submits it, built from
// parts (guidelines section 5, "Financial statements"):
//
//   <Statement.Root columns={[{ id: '2026', label: '2026' }, { id: '2025', label: '2025' }]} change>
//     <Statement.Heading company="Apotek Sehat" title="Laporan Laba Rugi"
//                        period="Untuk tahun yang berakhir 31 Desember 2026" />
//     <Statement.Columns>
//       <Statement.Group id="revenue" label="Pendapatan" values={[1020100000, 911700000]}>
//         <Statement.Line label="Penjualan" values={[1032400000, 921800000]} onOpen={openJournal} />
//         <Statement.Line label="Retur penjualan" values={[-12300000, -10100000]} />
//       </Statement.Group>
//       <Statement.Subtotal label="Pendapatan bersih" values={[1020100000, 911700000]} />
//       …
//       <Statement.Total label="Laba bersih" values={[92383000, 73911000]} />
//     </Statement.Columns>
//     <Statement.CheckLine a={totalAssets} b={totalLiabilitiesAndEquity} />   balance sheet
//   </Statement.Root>
//
// Or from data: <Statement.Model model={model} /> draws a StatementModel
// (model.ts), summing the subtotals and totals, and adds the balance check;
// statementSheet (sheet.ts) turns the same model into Excel rows with
// formulas. Statement.Print is the paper copy (letterhead, signatures,
// Draft / Final), printed with the browser. StatementHeader is the page's
// header (period kind and picker, compare, Final, Download PDF, "...").
//
// Negative amounts show in brackets, in the language's digit grouping
// (1.032.400.000 in Indonesian), with tabular figures, right aligned. On
// phones (rule 7) the table is one column with no sideways scroll: the
// account on the left, the amount on the right, and with compare on a small
// line under it ("2025: 921.800.000") and the change; StatementHeader shows
// one period button that opens a sheet. Statement.Print is a still copy: no
// fold chevrons, no amount links. The looks are the `sanStatement`,
// `sanStatementPrint` and `sanStatementHeader` slot recipes.

export { statementTexts } from './texts';

export const Statement = {
  Root: StatementRoot,
  Heading: StatementHeading,
  Columns: StatementColumns,
  Section: StatementSection,
  Group: StatementGroup,
  Line: StatementLine,
  Subtotal: StatementSubtotal,
  Total: StatementTotal,
  CheckLine: StatementCheckLine,
  Model: StatementModelView,
  Print: StatementPrint,
};
