import { Button, chakra } from '@chakra-ui/react';
import type { ReactNode } from 'react';
import { useIsPhone } from '../../../dates/hooks';
import { icons } from '../../../icons';
import { useTexts } from '../../../i18n/context';
import { useSlotStyles } from '../../../theme/recipe';
import { useStatementActions } from '../actions';
import { type PeriodKind, periodKinds } from '../period';
import type { statementHeaderRecipe } from '../Statement.recipe';
import { type StatementTranslations, statementTexts } from '../texts';
import { CompareSwitch } from './CompareSwitch';
import { FinalBadge } from './FinalBadge';
import { HeaderMenu } from './HeaderMenu';
import { KindSwitch } from './KindSwitch';
import { PhoneHeader } from './PhoneHeader';

export interface StatementHeaderProps {
  // title is the page's h1 ("Laba rugi"); description the line under it
  // (from the md breakpoint on).
  title: ReactNode;
  description?: ReactNode;
  // kind / onKindChange: the kind of period (day, week, month, year), shown
  // as a switch before the picker; kinds limits the choice.
  kind?: PeriodKind;
  onKindChange?(details: { kind: PeriodKind }): void;
  kinds?: readonly PeriodKind[];
  // period is the period's picker (one of the kit's pickers).
  period?: ReactNode;
  // periodText is the period in short ("2026", "Des 2026", periodLabel): the
  // phone's period button shows it after the kind ("Tahunan · 2026").
  periodText?: string;
  // compare / onCompareChange: the compare switch; compareLabel names the
  // previous period ("vs 2025"; default "Compare").
  compare?: boolean;
  onCompareChange?(details: { compare: boolean }): void;
  compareLabel?: string;
  // final shows the "Final" badge with a lock: the period is closed.
  final?: boolean;
  // The actions; each one shows only when given (leave out what the user's
  // role cannot use). onReopen is for the owner only; it asks first.
  onDownloadPdf?(): void;
  onDownloadExcel?(): void;
  onClosePeriod?(): void;
  onReopen?(): void | Promise<void>;
  // topBarActions: on phones the app shows Download PDF and "..." in its top
  // bar (useStatementActions + AppShell.PageActions phoneOnly), so the
  // header leaves them out there. Desktop keeps them in the header.
  topBarActions?: boolean;
  translations?: StatementTranslations;
}

// StatementHeader is the top of a statement page (rule 4): the title and
// description, then the period kind and picker, the compare switch, the
// Final badge (rule 5), Download PDF (outline) and "..." with Excel and the
// period's closing (Tutup buku) or reopening. Below the md breakpoint it is
// PhoneHeader (rule 7): the title with the badge, one period button that
// opens a sheet, and the compare switch.
export function StatementHeader(props: StatementHeaderProps) {
  const { title, description, kind, onKindChange, kinds = periodKinds, period, periodText, compare } = props;
  const { onCompareChange, compareLabel, final = false, topBarActions = false, translations } = props;
  const texts = useTexts(statementTexts, translations);
  const styles = useSlotStyles<typeof statementHeaderRecipe>('sanStatementHeader');
  const phone = useIsPhone();
  const actions = useStatementActions({ ...props, final });
  const label = compareLabel ?? texts.text('compare');

  if (phone) {
    return (
      <PhoneHeader
        texts={texts}
        styles={styles}
        title={title}
        final={final}
        kind={kind}
        kinds={kinds}
        onKindChange={onKindChange && ((k) => onKindChange({ kind: k }))}
        periodText={periodText}
        period={period}
        compare={!!compare}
        onCompareChange={onCompareChange && ((c) => onCompareChange({ compare: c }))}
        compareLabel={label}
        actions={actions}
        topBarActions={topBarActions}
      />
    );
  }

  return (
    <chakra.div css={styles.root} data-testid="statement-header">
      <chakra.div css={styles.text}>
        <chakra.h1 css={styles.title}>{title}</chakra.h1>
        {description && <chakra.p css={styles.description}>{description}</chakra.p>}
      </chakra.div>
      <chakra.div css={styles.controls}>
        {kind && onKindChange && (
          <KindSwitch kinds={kinds} kind={kind} texts={texts} onChange={(k) => onKindChange({ kind: k })} />
        )}
        {period && <chakra.div css={styles.picker}>{period}</chakra.div>}
        {onCompareChange && (
          <CompareSwitch
            compare={!!compare}
            onChange={(c) => onCompareChange({ compare: c })}
            label={label}
            css={styles.compare}
          />
        )}
        {final && <FinalBadge texts={texts} css={styles.final} />}
        {actions.pdf && (
          <Button variant="outline" size="sm" colorPalette="brand" onClick={actions.pdf.onSelect} data-testid="statement-pdf">
            <icons.download />
            {actions.pdf.label}
          </Button>
        )}
        {actions.more.length > 0 && <HeaderMenu items={actions.more} label={texts.text('more')} icon={<icons.more />} />}
      </chakra.div>
    </chakra.div>
  );
}
