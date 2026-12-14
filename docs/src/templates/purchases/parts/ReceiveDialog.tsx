import { Field, Grid, Input, Text } from '@chakra-ui/react';
import { DatePicker, FormDialog, fromIsoDate, toDateValue, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import type { BuyOrder } from '../buying';
import type { PoKey } from '../messages';
import { checkReceive, hasErrors, type ReceiveErrors, type ReceiveForm, type ReceiveLine, receiveCount, startReceive } from '../receive';
import { countText, unitOfLines } from '../words';
import { receiveCols, ReceiveRow } from './ReceiveRow';

export interface ReceiveDialogProps {
  o: BuyOrder;
  open: boolean;
  onOpenChange(details: { open: boolean }): void;
  onReceive(form: ReceiveForm): Promise<void>;
}

const heads = ['po.line.medicine', 'po.recvCol.qty', 'po.recvCol.batch', 'po.recvCol.expiry'] as const;

// ReceiveDialog is "Receive goods" (a large dialog, full screen on phones):
// the supplier's invoice number and the day, then each medicine still to
// come with what is left filled in, its batch and expiry. The solid button
// says how much comes in ("Receive 40 box"). The page gives it a new key
// each time it opens, so it starts afresh.
export function ReceiveDialog({ o, open, onOpenChange, onReceive }: ReceiveDialogProps) {
  const { t } = useT<PoKey>();
  const [form, setForm] = useState<ReceiveForm>(() => startReceive(o));
  const [errors, setErrors] = useState<ReceiveErrors>({ lines: {} });
  const setLine = (sku: string, change: Partial<ReceiveLine>) =>
    setForm((f) => ({ ...f, lines: f.lines.map((l) => (l.sku === sku ? { ...l, ...change } : l)) }));
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      size="lg"
      title={t('po.recvTitle', { no: o.no })}
      description={t('po.recvHelp')}
      saveLabel={t('po.recvSave', { count: countText(t, receiveCount(form), unitOfLines(form.lines)) })}
      onSubmit={async () => {
        const found = checkReceive(form);
        setErrors(found);
        if (hasErrors(found)) return false;
        await onReceive(form);
      }}
      data-testid="receive-dialog"
    >
      <Grid templateColumns={{ base: '1fr', md: '1fr 1fr' }} gap="3">
        <Field.Root required invalid={errors.invoice}>
          <Field.Label>
            {t('po.invoice')}
            <Field.RequiredIndicator />
          </Field.Label>
          <Input value={form.invoice} onChange={(e) => setForm((f) => ({ ...f, invoice: e.target.value }))} data-testid="recv-invoice" />
          <Field.ErrorText>{t('po.err.invoice')}</Field.ErrorText>
        </Field.Root>
        <Field.Root>
          <Field.Label>{t('po.recvDay')}</Field.Label>
          <DatePicker
            value={toDateValue(form.day)}
            onValueChange={({ iso }) => {
              const d = iso ? fromIsoDate(iso) : null;
              if (d) setForm((f) => ({ ...f, day: d }));
            }}
            label={t('po.recvDay')}
          />
        </Field.Root>
      </Grid>
      <div>
        <Grid templateColumns={receiveCols} gap="3" hideBelow="md" pb="2" borderBottomWidth="1px" borderColor="border">
          {heads.map((k) => (
            <Text key={k} textStyle="xs" fontWeight="semibold" color="ink.muted" textTransform="uppercase">
              {t(k)}
            </Text>
          ))}
        </Grid>
        {form.lines.map((l) => (
          <ReceiveRow key={l.sku} line={l} errors={errors.lines[l.sku] ?? {}} onChange={(c) => setLine(l.sku, c)} />
        ))}
        {errors.none && (
          <Text textStyle="sm" color="red.fg" mt="2" data-testid="recv-none">
            {t('po.err.none')}
          </Text>
        )}
      </div>
    </FormDialog>
  );
}
