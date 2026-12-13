import { chakra, type HTMLChakraProps } from '@chakra-ui/react';
import { type ReactNode, type Ref, useCallback, useImperativeHandle, useRef } from 'react';
import { useTexts } from '../../../i18n/context';
import { useSlotStyles } from '../../../theme/recipe';
import { StillContext } from '../context';
import { printStatement } from '../print';
import type { statementPrintRecipe } from '../Statement.recipe';
import { type StatementTranslations, statementTexts } from '../texts';

export interface StatementSigner {
  // role is the signature's heading ("Dibuat oleh"); default Prepared by,
  // then Approved by.
  role?: ReactNode;
  // name and title are printed under the line ("Rina Wulandari", "Pemilik").
  name?: ReactNode;
  title?: ReactNode;
}

// StatementPrintHandle prints the paper copy (ref of Statement.Print).
export interface StatementPrintHandle {
  print(): void;
}

export interface StatementPrintProps extends Omit<HTMLChakraProps<'div'>, 'ref'> {
  // company is the letterhead: the name, the address and the tax number.
  company: { name: ReactNode; address?: ReactNode; taxId?: string };
  // final marks the period as closed: the footer says Final, else Draft.
  final?: boolean;
  // signers are the signature block (two by default: prepared, approved).
  signers?: readonly StatementSigner[];
  // printedAt is the date printed in the footer ("13 Desember 2026").
  printedAt?: ReactNode;
  // children is the Statement as on screen.
  children?: ReactNode;
  translations?: StatementTranslations;
  // handle gives print(): the paper copy alone through the browser's print.
  handle?: Ref<StatementPrintHandle>;
}

// Print is the paper copy of a statement (rule 6), ready to sign and submit:
// the letterhead, the statement, the signature block, and a footer with
// Draft or Final. On screen it is an A4 preview; handle.print() (or
// printStatement) prints it alone, the page numbers and the mark in the page
// margins, so the browser's "Save as PDF" makes the PDF. The statement in
// it is a still copy, on screen too: no fold chevrons, no amount links, no
// buttons, every group open.
export function StatementPrint({
  company,
  final = false,
  signers,
  printedAt,
  children,
  translations,
  handle,
  css,
  ...rest
}: StatementPrintProps) {
  const texts = useTexts(statementTexts, translations);
  const styles = useSlotStyles<typeof statementPrintRecipe>('sanStatementPrint');
  const sheet = useRef<HTMLDivElement>(null);
  const status = texts.text(final ? 'final' : 'draft');
  const print = useCallback(() => {
    if (sheet.current) printStatement(sheet.current, { status, pageOf: texts.text('pageOf') });
  }, [status, texts]);
  useImperativeHandle(handle, () => ({ print }), [print]);
  const people = signers ?? [{ role: texts.text('preparedBy') }, { role: texts.text('approvedBy') }];
  return (
    <chakra.div ref={sheet} css={[styles.sheet, css]} data-final={final} data-testid="statement-print" {...rest}>
      <chakra.header css={styles.letterhead}>
        <chakra.p css={styles.company}>{company.name}</chakra.p>
        {company.address && <chakra.p css={styles.address}>{company.address}</chakra.p>}
        {company.taxId && <chakra.p css={styles.address}>{texts.text('taxId', { id: company.taxId })}</chakra.p>}
      </chakra.header>
      <chakra.div css={styles.statement}>
        <StillContext.Provider value>{children}</StillContext.Provider>
      </chakra.div>
      <chakra.div css={styles.signatures} data-testid="statement-signatures">
        {people.map((p, i) => (
          <chakra.div key={i} css={styles.signature}>
            <div>{p.role ?? (i === 0 ? texts.text('preparedBy') : texts.text('approvedBy'))}</div>
            <chakra.div css={styles.signSpace} aria-hidden />
            {p.name && <chakra.div css={styles.signName}>{p.name}</chakra.div>}
            {p.title && <div>{p.title}</div>}
          </chakra.div>
        ))}
      </chakra.div>
      <chakra.footer css={styles.footer} data-testid="statement-print-footer">
        <span>{status}</span>
        {printedAt && (
          <span>
            {texts.text('printed')} · {printedAt}
          </span>
        )}
      </chakra.footer>
    </chakra.div>
  );
}
