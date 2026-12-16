import { chakra, Input } from '@chakra-ui/react';
import { formatMoney, useT } from '@wargasipil/san-ui-kit';
import type { ReactNode } from 'react';
import type { CashKey } from '../messages';

export interface NoteRowProps {
  // note is the banknote's value; null for the coins line.
  note: number | null;
  // field replaces the count input (the coins take an amount).
  field?: ReactNode;
  count?: number;
  onCount?(text: string): void;
  total: number;
}

// NoteRow is one line of a cash count: the note ("Rp 100.000"), how many
// were counted, and what they add up to.
export function NoteRow({ note, field, count, onCount, total }: NoteRowProps) {
  const { t, lang } = useT<CashKey>();
  const name = note === null ? t('cash.count.coins') : formatMoney(note, lang);
  return (
    <chakra.div display="grid" gridTemplateColumns="6.5rem 5.5rem 1fr" alignItems="center" gap="3" py="1.5" fontVariantNumeric="tabular-nums">
      <chakra.span textStyle="sm" color="ink">
        {name}
      </chakra.span>
      {field ?? (
        <Input
          size="sm"
          inputMode="numeric"
          textAlign="center"
          fontWeight="semibold"
          value={count ? String(count) : ''}
          placeholder="0"
          onChange={(e) => onCount?.(e.target.value)}
          aria-label={t('cash.count.of', { note: name })}
          data-testid={`count-${note}`}
        />
      )}
      <chakra.span textStyle="sm" color="ink.muted" textAlign="end">
        {formatMoney(total, lang, { currency: '' })}
      </chakra.span>
    </chakra.div>
  );
}
