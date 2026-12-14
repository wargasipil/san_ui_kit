import { chakra, IconButton, type SystemStyleObject } from '@chakra-ui/react';
import type { ReactNode } from 'react';
import { icons } from '../../../icons';
import type { Texts } from '../../../i18n/context';
import type { StatementActions } from '../actions';
import type { PeriodKind } from '../period';
import type { HeaderStyleSlot } from '../styles/header';
import type { StatementTextName } from '../texts';
import { CompareSwitch } from './CompareSwitch';
import { FinalBadge } from './FinalBadge';
import { HeaderMenu } from './HeaderMenu';
import { PeriodSheet } from './PeriodSheet';

interface PhoneHeaderProps {
  texts: Texts<StatementTextName>;
  styles: Record<HeaderStyleSlot, SystemStyleObject>;
  title: ReactNode;
  final: boolean;
  kind?: PeriodKind;
  kinds: readonly PeriodKind[];
  onKindChange?(kind: PeriodKind): void;
  periodText?: string;
  period?: ReactNode;
  compare: boolean;
  onCompareChange?(compare: boolean): void;
  compareLabel: string;
  actions: StatementActions;
  // topBarActions: the app shows Download PDF and "..." in its top bar.
  topBarActions: boolean;
}

// PhoneHeader is StatementHeader below the md breakpoint (rule 7): the title
// with the Final badge, then one row with the period button (its sheet holds
// the kind and the date) and the compare switch. Download PDF and "..." sit
// in the app's top bar (topBarActions), else at the end of the title row.
export function PhoneHeader(props: PhoneHeaderProps) {
  const { texts, styles, title, final, kind, kinds, onKindChange, periodText, period } = props;
  const { compare, onCompareChange, compareLabel, actions, topBarActions } = props;
  const showActions = !topBarActions && (actions.pdf || actions.more.length > 0);
  const showPeriod = !!period || (!!kind && !!onKindChange);
  return (
    <chakra.div css={styles.root} data-phone="" data-testid="statement-header">
      <chakra.div css={styles.phoneTitle}>
        {/* data-san-page-title: inside AppShell the title shows in the phone's
            top bar, so this one hides there; the Final badge stays. */}
        <chakra.h1 css={styles.title} data-san-page-title="">
          {title}
        </chakra.h1>
        {final && <FinalBadge texts={texts} css={styles.final} />}
      </chakra.div>
      {showActions && (
        <chakra.div display="flex" gap="1">
          {actions.pdf && (
            <IconButton
              variant="outline"
              size="sm"
              colorPalette="brand"
              aria-label={actions.pdf.label}
              onClick={actions.pdf.onSelect}
              data-testid="statement-pdf"
            >
              <icons.download />
            </IconButton>
          )}
          {actions.more.length > 0 && <HeaderMenu items={actions.more} label={texts.text('more')} icon={<icons.more />} />}
        </chakra.div>
      )}
      {(showPeriod || onCompareChange) && (
        <chakra.div css={styles.phoneRow}>
          {showPeriod && (
            <PeriodSheet
              texts={texts}
              styles={styles}
              kind={kind}
              kinds={kinds}
              onKindChange={onKindChange}
              periodText={periodText}
              period={period}
            />
          )}
          {onCompareChange && (
            <CompareSwitch compare={compare} onChange={onCompareChange} label={compareLabel} css={styles.phoneCompare} />
          )}
        </chakra.div>
      )}
    </chakra.div>
  );
}
