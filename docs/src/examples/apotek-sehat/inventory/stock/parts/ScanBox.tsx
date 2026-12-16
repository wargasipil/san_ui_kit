import { chakra, Input, InputGroup } from '@chakra-ui/react';
import { notify, useT } from '@wargasipil/san-ui-kit';
import { ScanLineIcon } from 'lucide-react';
import { useState } from 'react';
import { type CountLine, findLine } from '../count';
import type { StkKey } from '../messages';
import { SCAN_ID } from './CountInput';

export interface ScanBoxProps {
  lines: readonly CountLine[];
  onFound(line: CountLine): void;
}

// ScanBox is where a scanner types: a batch number or a medicine's code and
// Enter finds its line (the scanner sends the Enter itself); an unknown code
// says so and keeps the box for the next try.
export function ScanBox({ lines, onFound }: ScanBoxProps) {
  const { t } = useT<StkKey>();
  const [code, setCode] = useState('');
  return (
    <chakra.form
      mb="4"
      onSubmit={(e) => {
        e.preventDefault();
        const found = findLine(lines, code);
        if (!found) {
          notify(t('stk.cnt.notFound', { code: code.trim() }), 'warning', t('stk.cnt.notFoundHint'));
          return;
        }
        setCode('');
        onFound(found);
      }}
    >
      <InputGroup startElement={<ScanLineIcon />}>
        <Input
          id={SCAN_ID}
          size="xl"
          bg="bg"
          borderWidth="2px"
          borderColor="brand.solid"
          autoComplete="off"
          value={code}
          onChange={(e) => setCode(e.currentTarget.value)}
          placeholder={t('stk.cnt.scan')}
          aria-label={t('stk.cnt.scanShort')}
          data-testid="count-scan"
        />
      </InputGroup>
    </chakra.form>
  );
}
