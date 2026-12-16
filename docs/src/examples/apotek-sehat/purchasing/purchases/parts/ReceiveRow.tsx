import { Box, Field, Grid, Input, Text } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import { buyMedicineOf } from '../buying';
import type { PoKey } from '../messages';
import type { LineErrors, ReceiveLine } from '../receive';

export const receiveCols = { base: '1fr 1fr 1fr', md: 'minmax(0, 2fr) minmax(5rem, 1fr) minmax(6rem, 1.3fr) minmax(6rem, 1.1fr)' };

export interface ReceiveRowProps {
  line: ReceiveLine;
  errors: LineErrors;
  onChange(change: Partial<ReceiveLine>): void;
}

// ReceiveRow is one medicine still to come: its name with "ordered 50 · 20
// in already", how many came now (filled with what is left), the batch and
// the expiry (mm/yy), both required when any came. On phones the
// fields stack under the name, each with its column's label above it.
export function ReceiveRow({ line, errors, onChange }: ReceiveRowProps) {
  const { t } = useT<PoKey>();
  const m = buyMedicineOf(line.sku);
  const what = (k: PoKey) => t('po.lineLabel', { what: t(k), name: m.name });
  const expiryError =
    errors.expiry === 'required' ? t('po.err.expiry') : errors.expiry === 'format' ? t('po.err.expiryFormat') : t('po.err.expiryPast');
  return (
    <Grid
      templateColumns={receiveCols}
      gap="3"
      py="3"
      alignItems="start"
      borderBottomWidth="1px"
      borderColor="border"
      data-testid={`recv-${line.sku}`}
    >
      <Box gridColumn={{ base: '1 / -1', md: 'auto' }} minW="0" pt={{ md: '2' }}>
        <Text>{m.name}</Text>
        <Text textStyle="xs" color="ink.muted">
          {t('po.recvOrdered', { n: line.ordered, m: line.before })}
        </Text>
      </Box>
      <Field.Root invalid={errors.qty}>
        <Field.Label hideFrom="md" textStyle="xs" color="ink.muted" aria-hidden>
          {t('po.recvCol.qty')}
        </Field.Label>
        <Input
          inputMode="numeric"
          value={line.qty}
          aria-label={what('po.recvCol.qty')}
          onChange={(e) => onChange({ qty: e.target.value.replace(/\D/g, '') })}
          data-testid={`recv-${line.sku}-qty`}
        />
        <Field.ErrorText>{t('po.err.qty', { n: line.left })}</Field.ErrorText>
      </Field.Root>
      <Field.Root invalid={errors.batch}>
        <Field.Label hideFrom="md" textStyle="xs" color="ink.muted" aria-hidden>
          {t('po.recvCol.batch')}
        </Field.Label>
        <Input
          value={line.batch}
          placeholder={t('po.batchHolder')}
          aria-label={what('po.recvCol.batch')}
          onChange={(e) => onChange({ batch: e.target.value })}
          data-testid={`recv-${line.sku}-batch`}
        />
        <Field.ErrorText>{t('po.err.batch')}</Field.ErrorText>
      </Field.Root>
      <Field.Root invalid={errors.expiry !== undefined}>
        <Field.Label hideFrom="md" textStyle="xs" color="ink.muted" aria-hidden>
          {t('po.recvCol.expiry')}
        </Field.Label>
        <Input
          inputMode="numeric"
          value={line.expiry}
          placeholder={t('po.expiryHolder')}
          aria-label={what('po.recvCol.expiry')}
          onChange={(e) => onChange({ expiry: e.target.value })}
          data-testid={`recv-${line.sku}-expiry`}
        />
        <Field.ErrorText>{expiryError}</Field.ErrorText>
      </Field.Root>
    </Grid>
  );
}
