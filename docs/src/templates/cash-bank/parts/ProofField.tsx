import { Button, chakra, IconButton } from '@chakra-ui/react';
import { icons, useT } from '@wargasipil/san-ui-kit';
import { PaperclipIcon } from 'lucide-react';
import { useRef } from 'react';
import type { CashKey } from '../messages';

export interface ProofFieldProps {
  // value is the attached file's name; null without one.
  value: string | null;
  onChange(name: string | null): void;
}

// ProofField attaches a receipt: a dashed button that opens the file picker
// (photos and PDFs), then the file's name with a button to remove it. The
// example keeps only the name; an app uploads the file.
export function ProofField({ value, onChange }: ProofFieldProps) {
  const { t } = useT<CashKey>();
  const input = useRef<HTMLInputElement>(null);
  if (value) {
    return (
      <chakra.div display="flex" alignItems="center" gap="2" px="3" minH="10" borderWidth="1px" borderColor="border" rounded="md">
        <PaperclipIcon size={16} aria-hidden />
        <chakra.span flex="1" textStyle="sm" truncate data-testid="proof-name">
          {value}
        </chakra.span>
        <IconButton size="xs" variant="ghost" aria-label={t('cash.form.removeProof', { name: value })} onClick={() => onChange(null)}>
          <icons.close />
        </IconButton>
      </chakra.div>
    );
  }
  return (
    <>
      <chakra.input
        ref={input}
        type="file"
        accept="image/*,application/pdf"
        srOnly
        tabIndex={-1}
        onChange={(e) => onChange(e.target.files?.[0]?.name ?? null)}
        data-testid="proof-input"
      />
      <Button
        variant="outline"
        w="full"
        borderStyle="dashed"
        color="ink.muted"
        fontWeight="normal"
        onClick={() => input.current?.click()}
      >
        <PaperclipIcon />
        {t('cash.form.attach')}
      </Button>
    </>
  );
}
