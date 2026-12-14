import { Button, chakra } from '@chakra-ui/react';
import { quickCountText } from '../../../components/QuickFilter';
import { icons } from '../../../icons';
import { useImportUi } from '../context';
import type { ImportResult } from '../types';

export interface ImportResultStepProps {
  result: ImportResult;
  onReportDownload?(result: ImportResult): void;
  onAgain(): void;
}

// ResultStep is the third step: three tiles, Created (green), Updated and
// Skipped (red when some rows were skipped). On phones "Download report" and
// "Import another file" are full-width buttons under the tiles (desktop has
// them in the footer).
export function ImportResultStep({ result, onReportDownload, onAgain }: ImportResultStepProps) {
  const { styles, texts, sheet } = useImportUi();
  const tiles = [
    { name: 'created', value: result.created, tone: result.created > 0 ? 'good' : undefined },
    { name: 'updated', value: result.updated, tone: undefined },
    { name: 'skippedTile', value: result.skipped, tone: result.skipped > 0 ? 'bad' : undefined },
  ] as const;
  return (
    <>
      <chakra.dl css={styles.tiles} m="0" data-testid="import-result">
        {tiles.map((t) => (
          <chakra.div key={t.name} css={styles.tile}>
            <chakra.dt css={styles.tileLabel}>{texts.text(t.name)}</chakra.dt>
            <chakra.dd css={styles.tileValue} m="0" data-tone={t.tone} data-testid={`import-${t.name}`}>
              {quickCountText(t.value, texts.lang)}
            </chakra.dd>
          </chakra.div>
        ))}
      </chakra.dl>
      {sheet && (
        <chakra.div css={styles.phoneExtra}>
          {onReportDownload && (
            <Button variant="outline" size="lg" onClick={() => onReportDownload(result)} data-testid="import-report">
              <icons.download />
              {texts.text('report')}
            </Button>
          )}
          <Button variant="outline" size="lg" onClick={onAgain} data-testid="import-again">
            {texts.text('again')}
          </Button>
        </chakra.div>
      )}
    </>
  );
}
