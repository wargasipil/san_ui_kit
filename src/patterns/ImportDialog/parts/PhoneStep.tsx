import { chakra } from '@chakra-ui/react';
import { useImportUi } from '../context';
import { type ImportStep, importSteps, stepNumber } from '../logic';

// PhoneStep is the line that replaces the numbered steps on phones: "Step 2
// of 3 · daftar-obat.xlsx".
export function ImportPhoneStep({ step, fileName }: { step: ImportStep; fileName?: string }) {
  const { styles, texts } = useImportUi();
  return (
    <chakra.p css={styles.phoneStep} data-testid="import-phone-step">
      {texts.text('stepOf', { n: stepNumber(step), total: importSteps.length })}
      {fileName && ` · ${fileName}`}
    </chakra.p>
  );
}
