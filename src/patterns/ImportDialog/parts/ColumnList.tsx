import { chakra } from '@chakra-ui/react';
import { useImportUi } from '../context';

export interface ImportColumnListProps {
  required: readonly string[];
  optional?: readonly string[];
}

// ColumnList names the file's columns under the drop zone, as code chips:
// "Required columns: sku name unit price · optional: rx other_unit category".
export function ImportColumnList({ required, optional = [] }: ImportColumnListProps) {
  const { styles, texts } = useImportUi();
  return (
    <chakra.p css={styles.columns} data-testid="import-columns">
      <span>{texts.text('required')}</span>
      {required.map((c) => (
        <chakra.code key={c} css={styles.code}>
          {c}
        </chakra.code>
      ))}
      {optional.length > 0 && (
        <>
          <span>· {texts.text('optional')}</span>
          {optional.map((c) => (
            <chakra.code key={c} css={styles.code}>
              {c}
            </chakra.code>
          ))}
        </>
      )}
    </chakra.p>
  );
}
