import { Button, chakra } from '@chakra-ui/react';
import type { ReactNode } from 'react';
import { FormAlert } from '../../../components/FormAlert';
import { icons } from '../../../icons';
import { useImportUi } from '../context';
import type { ImportSample } from '../types';
import { ImportColumnList } from './ColumnList';
import { ImportDropzone } from './Dropzone';

export interface ImportPickStepProps {
  accept?: string;
  acceptLabel?: ReactNode;
  required: readonly string[];
  optional?: readonly string[];
  file: File | null;
  error: string | null;
  disabled: boolean;
  onPick(file: File): void;
  onTemplate?(): void;
  sample?: ImportSample;
  onSample(): void;
}

// PickStep is the first step: the drop zone, a refused or unreadable file as
// an error alert, the required and optional columns, the template hint and,
// when the app offers one, the sample-file link. On phones "Download
// template" is a full-width button at its end (desktop has it in the footer).
export function ImportPickStep(props: ImportPickStepProps) {
  const { accept, acceptLabel, required, optional, file, error, disabled, onPick, onTemplate, sample, onSample } = props;
  const { styles, texts, sheet } = useImportUi();
  return (
    <>
      {error && (
        <FormAlert mb="3" data-testid="import-error">
          {error}
        </FormAlert>
      )}
      <ImportDropzone accept={accept} acceptLabel={acceptLabel} file={file} disabled={disabled} onPick={onPick} />
      <ImportColumnList required={required} optional={optional} />
      {onTemplate && <chakra.p css={styles.help}>{texts.text('templateHelp')}</chakra.p>}
      {sample && (
        <chakra.button type="button" css={styles.sample} disabled={disabled} onClick={onSample} data-testid="import-sample">
          {sample.label}
        </chakra.button>
      )}
      {sheet && onTemplate && (
        <chakra.div css={styles.phoneExtra}>
          <Button variant="outline" onClick={onTemplate} data-testid="import-template">
            <icons.download />
            {texts.text('template')}
          </Button>
        </chakra.div>
      )}
    </>
  );
}
