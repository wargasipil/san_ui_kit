import { Box, Field, Flex, Heading } from '@chakra-ui/react';
import {
  BusyButton,
  DatePicker,
  DetailPage,
  formatMoney,
  fromIsoDate,
  isoDate,
  MoneyInput,
  notify,
  toDateValue,
  useT,
  type Ymd,
} from '@wargasipil/san-ui-kit';
import { CheckIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Account } from '../data';
import { balanceOf } from '../ledger';
import type { CashKey } from '../messages';
import { difference, likelyCauses, remaining } from '../reconcile';
import type { CashStore } from '../useCashBank';
import { CauseList } from './CauseList';
import { CheckCard } from './CheckCard';
import { CheckRow } from './CheckRow';
import { DifferenceValue } from './DifferenceValue';

// The words of the check differ for a bank (its statement) and a wallet (its history).
const keysOf = (a: Account) =>
  a.type === 'bank'
    ? ({ date: 'cash.rec.dateBank', balance: 'cash.rec.balanceBank', hint: 'cash.rec.hintBank' } as const)
    : ({ date: 'cash.rec.dateWallet', balance: 'cash.rec.balanceWallet', hint: 'cash.rec.hintWallet' } as const);

// ReconcilePanel is the Reconcile balance tab of a bank account or wallet:
// the statement's day and the balance it shows (typed), the app's balance
// on that day, the difference (red, or a green "Matches"), and the likely
// causes to tick. "Record the difference as a fee" books what is left;
// "Save reconciliation" records the ticked fees the app did not have, sets
// the last reconciled day and clears the warning.
export function ReconcilePanel({ account: a, store }: { account: Account; store: CashStore }) {
  const { t, lang } = useT<CashKey>();
  const k = keysOf(a);
  const [day, setDay] = useState<Ymd>(store.today);
  const [bank, setBank] = useState<number | null>(null);
  const [ticked, setTicked] = useState<ReadonlySet<string>>(new Set());
  const [missingBalance, setMissingBalance] = useState(false);
  const endOfDay = `${isoDate(day)}T23:59`;
  // What the check writes down is booked at the end of the statement's day,
  // or now when that day is today.
  const bookAt = endOfDay > store.nowAt ? store.nowAt : endOfDay;

  const app = balanceOf(a, store.txns, endOfDay);
  const diff = bank === null ? null : difference(bank, app);
  const causes = useMemo(() => (diff ? likelyCauses(a, store.txns, day, diff) : []), [a, store.txns, day, diff]);
  const chosen = causes.filter((c) => ticked.has(c.id));
  const left = diff === null ? null : remaining(diff, chosen);
  const toggle = (id: string) =>
    setTicked((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const recordLeft = async () => {
    if (left === null || left === 0) return;
    await store.add([{ account: a.id, at: bookAt, amount: left, kind: 'adjust' }]);
    notify(t('cash.rec.recorded', { diff: formatMoney(left, lang) }), 'success');
  };

  const save = async () => {
    if (bank === null || left === null) {
      setMissingBalance(true);
      return;
    }
    const add = chosen
      .filter((c) => c.kind === 'missing')
      .map((c) => ({ account: a.id, at: bookAt, amount: c.amount, kind: c.txn.kind }));
    await store.check(a.id, { date: day, difference: left, add });
    setTicked(new Set());
    if (left === 0) notify(t('cash.rec.saved', { name: a.name }), 'success');
    else notify(t('cash.rec.savedDiff', { name: a.name, diff: formatMoney(left, lang) }), 'warning');
  };

  return (
    <DetailPage.Panel value="reconcile">
      <CheckCard>
        <CheckRow label={t(k.date)}>
          <Box maxW="15rem" ms="auto">
            <DatePicker
              value={toDateValue(day)}
              onValueChange={({ iso }) => setDay((iso && fromIsoDate(iso)) || store.today)}
              max={toDateValue(store.today)}
              label={t(k.date)}
              data-testid="statement-date"
            />
          </Box>
        </CheckRow>
        <CheckRow label={t(k.balance)} hint={t(k.hint)}>
          <Field.Root invalid={missingBalance && bank === null} maxW="15rem" ms="auto">
            <MoneyInput
              value={bank}
              onValueChange={({ value }) => {
                setBank(value);
                setMissingBalance(false);
              }}
              aria-label={t(k.balance)}
              css={{ textAlign: 'end', fontWeight: 'semibold' }}
              data-testid="bank-balance"
            />
            <Field.ErrorText>{t('cash.rec.needBalance')}</Field.ErrorText>
          </Field.Root>
        </CheckRow>
        <CheckRow label={t('cash.rec.app')} testId="app-balance">
          {formatMoney(app, lang, { currency: '' })}
        </CheckRow>
        <CheckRow label={t('cash.rec.difference')} strong testId="difference">
          <DifferenceValue value={diff} />
        </CheckRow>
        {chosen.length > 0 && (
          <CheckRow label={t('cash.rec.left')} strong testId="difference-left">
            <DifferenceValue value={left} />
          </CheckRow>
        )}
      </CheckCard>

      {causes.length > 0 && (
        <>
          <Heading as="h3" textStyle="sm" fontWeight="semibold" color="ink" mb="1">
            {t('cash.rec.causes')}
          </Heading>
          <CauseList account={a} causes={causes} month={day} ticked={ticked} onToggle={toggle} byId={store.byId} />
        </>
      )}

      <Flex gap="2" justify="flex-end" wrap="wrap" mt="4">
        {left !== null && left !== 0 && (
          <BusyButton variant="outline" size="sm" onClick={recordLeft} data-testid="record-difference">
            {t(left < 0 ? 'cash.rec.asFee' : 'cash.rec.asIncome')}
          </BusyButton>
        )}
        {/* Outline on phones: the action bar below holds the screen's one solid button. */}
        <BusyButton
          colorPalette="brand"
          variant={{ base: 'outline', md: 'solid' }}
          size="sm"
          onClick={save}
          data-testid="save-reconcile"
        >
          <CheckIcon />
          {t('cash.rec.save')}
        </BusyButton>
      </Flex>
    </DetailPage.Panel>
  );
}
