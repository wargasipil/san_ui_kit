import { Checkbox, chakra } from '@chakra-ui/react';
import { formatMoney, formatMonth, useT } from '@wargasipil/san-ui-kit';
import type { Account } from '../data';
import type { CashKey } from '../messages';
import type { Cause } from '../reconcile';
import { whenText } from '../statementColumns';
import { describe } from '../words';

export interface CauseListProps {
  account: Account;
  causes: readonly Cause[];
  // month is the statement's month, named in a guessed fee ("for December").
  month: { year: number; month: number };
  ticked: ReadonlySet<string>;
  onToggle(id: string): void;
  byId(id: string): Account | undefined;
}

// CauseList lists the likely causes of a difference, each with a check box:
// a fee the app has not recorded yet ("Not recorded", guessed from last
// month), then the last movements before the statement. Ticking one says it
// explains part of the difference; the panel shows what is left.
export function CauseList({ account, causes, month, ticked, onToggle, byId }: CauseListProps) {
  const i18n = useT<CashKey>();
  const { t, lang } = i18n;
  return (
    <chakra.ul listStyleType="none" m="0" p="0" data-testid="cause-list">
      {causes.map((c) => {
        const what = describe(c.txn, account, byId, i18n).main;
        const text =
          c.kind === 'missing' ? t('cash.rec.feeGuess', { what, month: formatMonth(month.year, month.month, lang) }) : what;
        return (
          <chakra.li key={c.id} borderBottomWidth="1px" borderColor="border" _last={{ borderBottomWidth: '0' }}>
            <Checkbox.Root
              checked={ticked.has(c.id)}
              onCheckedChange={() => onToggle(c.id)}
              colorPalette="brand"
              display="grid"
              gridTemplateColumns={{ base: 'auto 1fr auto', md: 'auto 9rem 1fr auto' }}
              alignItems="center"
              columnGap="3"
              w="full"
              py="3"
              cursor="pointer"
              data-testid={`cause-${c.kind}`}
            >
              <Checkbox.HiddenInput />
              <Checkbox.Control />
              <chakra.span
                hideBelow="md"
                textStyle="xs"
                fontFamily={c.kind === 'missing' ? undefined : 'mono'}
                fontWeight={c.kind === 'missing' ? 'semibold' : undefined}
                color={c.kind === 'missing' ? 'orange.fg' : 'ink.muted'}
              >
                {c.kind === 'missing' ? t('cash.rec.notRecorded') : whenText(c.txn.at, lang)}
              </chakra.span>
              <Checkbox.Label fontWeight="normal" textStyle="sm" color="ink">
                {text}
                <chakra.span hideFrom="md" display="block" textStyle="xs" color={c.kind === 'missing' ? 'orange.fg' : 'ink.muted'}>
                  {c.kind === 'missing' ? t('cash.rec.notRecorded') : whenText(c.txn.at, lang)}
                </chakra.span>
              </Checkbox.Label>
              <chakra.span
                fontWeight="semibold"
                textStyle="sm"
                fontVariantNumeric="tabular-nums"
                color={c.amount >= 0 ? 'green.fg' : 'red.fg'}
                whiteSpace="nowrap"
              >
                {formatMoney(c.amount, lang, { sign: true, currency: '' })}
              </chakra.span>
            </Checkbox.Root>
          </chakra.li>
        );
      })}
    </chakra.ul>
  );
}
