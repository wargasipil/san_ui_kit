import { Button, chakra } from '@chakra-ui/react';
import { QuickFilter } from '../../../components/QuickFilter';
import { icons } from '../../../icons';
import { useImportUi } from '../context';
import { type ImportChip, chipOrder, chipRows, errorRows, importCounts } from '../logic';
import type { ImportColumn, ImportRow } from '../types';
import { ImportCheckCards } from './CheckCards';
import { ImportCheckTable } from './CheckTable';

export interface ImportCheckStepProps {
  rows: readonly ImportRow[];
  columns: readonly ImportColumn[];
  chip: ImportChip;
  onChip(chip: ImportChip): void;
  onErrorsDownload?(rows: ImportRow[]): void;
}

const chipText = { all: 'chipAll', new: 'chipNew', update: 'chipUpdate', error: 'chipError' } as const;

// CheckStep is the second step: nothing is saved yet. The quick chips All /
// New / Update / Errors with their counts (on phones Errors comes first and
// is where the step opens when some rows are wrong), then the rows of the
// chip: a table on desktop, cards on phones. On phones "Download wrong rows"
// is a full-width button after the cards (desktop has it in the footer).
export function ImportCheckStep({ rows, columns, chip, onChip, onErrorsDownload }: ImportCheckStepProps) {
  const { styles, texts, sheet } = useImportUi();
  const counts = importCounts(rows);
  const shown = chipRows(rows, chip);
  const items = chipOrder(counts, sheet).map((c) => ({
    value: c,
    label: texts.text(chipText[c]),
    count: counts[c],
    tone: c === 'error' ? ('action' as const) : undefined,
  }));
  return (
    <>
      {/* Four short chips fit a phone, and a status button would open a
          sheet over the full-screen dialog: keep the chips there. */}
      <QuickFilter
        phone="chips"
        css={styles.chips}
        label={texts.text('rows')}
        items={items}
        value={chip}
        onValueChange={({ value }) => onChip(value as ImportChip)}
      />
      {shown.length === 0 ? (
        <chakra.p css={styles.none}>{texts.text('none')}</chakra.p>
      ) : sheet ? (
        <ImportCheckCards rows={shown} columns={columns} />
      ) : (
        <ImportCheckTable rows={shown} columns={columns} />
      )}
      {sheet && onErrorsDownload && counts.error > 0 && (
        <chakra.div css={styles.phoneExtra}>
          <Button variant="outline" size="lg" onClick={() => onErrorsDownload(errorRows(rows))} data-testid="import-errors-download">
            <icons.download />
            {texts.text('errorsDownload')}
          </Button>
        </chakra.div>
      )}
    </>
  );
}
