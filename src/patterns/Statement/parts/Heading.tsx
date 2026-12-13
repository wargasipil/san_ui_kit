import { chakra, type HTMLChakraProps } from '@chakra-ui/react';
import type { ReactNode, Ref } from 'react';
import { useStatement } from '../context';

export interface StatementHeadingProps extends Omit<HTMLChakraProps<'div'>, 'title'> {
  // company is the business's name ("Apotek Sehat").
  company: ReactNode;
  // title is the statement's name ("Laporan Laba Rugi").
  title: ReactNode;
  // period is the period line ("Untuk tahun yang berakhir 31 Desember 2026",
  // see periodLine); " · in Rupiah" follows it.
  period?: ReactNode;
  // unit replaces "in Rupiah"; null drops it.
  unit?: ReactNode | null;
  ref?: Ref<HTMLDivElement>;
}

// Heading is the centred top of the statement (rule 1): the company, the
// statement's title, then the period and the unit on one line.
export function StatementHeading({ company, title, period, unit, css, ...rest }: StatementHeadingProps) {
  const { styles, texts } = useStatement();
  const shownUnit = unit === undefined ? texts.text('inRupiah') : unit;
  return (
    <chakra.div css={[styles.heading, css]} data-testid="statement-heading" {...rest}>
      <chakra.p css={styles.company}>{company}</chakra.p>
      <chakra.h2 css={styles.title}>{title}</chakra.h2>
      {(period || shownUnit) && (
        <chakra.p css={styles.period} data-testid="statement-period">
          {period}
          {period && shownUnit ? ' · ' : null}
          {shownUnit}
        </chakra.p>
      )}
    </chakra.div>
  );
}
