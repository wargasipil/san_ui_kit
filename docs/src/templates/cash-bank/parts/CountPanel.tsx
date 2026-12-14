import { Flex, Heading, SimpleGrid } from '@chakra-ui/react';
import { BusyButton, DetailPage, formatMoney, MoneyInput, notify, useT } from '@wargasipil/san-ui-kit';
import { CheckIcon } from 'lucide-react';
import { useState } from 'react';
import type { Account } from '../data';
import { balanceOf } from '../ledger';
import type { CashKey } from '../messages';
import { countTotal, difference, type NoteCounts, notes, readCount } from '../reconcile';
import type { CashStore } from '../useCashBank';
import { CheckCard } from './CheckCard';
import { CheckRow } from './CheckRow';
import { DifferenceValue } from './DifferenceValue';
import { NoteRow } from './NoteRow';

// CountPanel is the Count cash tab of a cash account: how many of each note
// (100.000 down to 1.000) and the coins as one amount, each line's total,
// then the counted total against the app's balance and the difference (a
// green "Matches" when they agree). "Save count" sets the last counted day
// and clears the warning.
export function CountPanel({ account: a, store }: { account: Account; store: CashStore }) {
  const { t, lang } = useT<CashKey>();
  const [counts, setCounts] = useState<NoteCounts>({});
  const [coins, setCoins] = useState<number | null>(null);
  const counted = countTotal(counts, coins);
  const app = balanceOf(a, store.txns);
  const diff = difference(counted, app);

  const save = async () => {
    await store.check(a.id, { date: store.today, difference: diff });
    if (diff === 0) notify(t('cash.count.saved', { name: a.name }), 'success');
    else notify(t('cash.count.savedDiff', { diff: formatMoney(diff, lang) }), 'warning');
  };

  return (
    <DetailPage.Panel value="count">
      <CheckCard py="3">
        <Heading as="h3" textStyle="sm" fontWeight="semibold" color="ink" mb="1">
          {t('cash.count.notes')}
        </Heading>
        <SimpleGrid columns={{ base: 1, lg: 2 }} columnGap="8" data-testid="note-grid">
          {notes.map((note) => (
            <NoteRow
              key={note}
              note={note}
              count={counts[note]}
              onCount={(text) => setCounts((c) => ({ ...c, [note]: readCount(text) }))}
              total={note * (counts[note] ?? 0)}
            />
          ))}
          <NoteRow
            note={null}
            field={
              <MoneyInput
                size="sm"
                currency={null}
                value={coins}
                onValueChange={({ value }) => setCoins(value)}
                aria-label={t('cash.count.coinsLabel')}
                css={{ textAlign: 'center', fontWeight: 'semibold' }}
                data-testid="count-coins"
              />
            }
            total={coins ?? 0}
          />
        </SimpleGrid>
      </CheckCard>
      <CheckCard>
        <CheckRow label={t('cash.count.total')} testId="counted">
          {formatMoney(counted, lang, { currency: '' })}
        </CheckRow>
        <CheckRow label={t('cash.rec.app')}>{formatMoney(app, lang, { currency: '' })}</CheckRow>
        <CheckRow label={t('cash.rec.difference')} strong testId="difference">
          <DifferenceValue value={diff} />
        </CheckRow>
      </CheckCard>
      <Flex justify="flex-end">
        {/* Outline on phones: the action bar below holds the screen's one solid button. */}
        <BusyButton
          colorPalette="brand"
          variant={{ base: 'outline', md: 'solid' }}
          size="sm"
          onClick={save}
          data-testid="save-count"
        >
          <CheckIcon />
          {t('cash.count.save')}
        </BusyButton>
      </Flex>
    </DetailPage.Panel>
  );
}
