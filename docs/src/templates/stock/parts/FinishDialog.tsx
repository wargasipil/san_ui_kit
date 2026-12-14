import { Alert, chakra, Stack, Table } from '@chakra-ui/react';
import { FormDialog, useT } from '@wargasipil/san-ui-kit';
import { type Count, differences, progressOf } from '../count';
import { medicineOf } from '../data';
import { money, number, warehouseName } from '../format';
import type { StkKey } from '../messages';

export interface FinishDialogProps {
  count: Count | null;
  onClose(): void;
  onFinish(c: Count): Promise<unknown>;
}

const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`);

// FinishDialog is the last look before a count closes: every difference
// (medicine, batch, system, counted, difference), the value of all of them
// at the buying price as the dialog's summary line (beside the buttons), a
// warning with the lines not counted (they keep the system's stock) and the
// solid Adjust stock.
export function FinishDialog({ count, onClose, onFinish }: FinishDialogProps) {
  const { t, lang } = useT<StkKey>();
  const diffs = count ? differences(count.lines) : [];
  const total = diffs.reduce((s, d) => s + d.value, 0);
  const todo = count ? progressOf(count.lines).todo : 0;
  return (
    <FormDialog
      open={count !== null}
      onOpenChange={({ open }) => !open && onClose()}
      title={count ? t('stk.fin.title', { no: count.no }) : ''}
      description={count ? t('stk.fin.description', { name: warehouseName(count.warehouse) }) : undefined}
      saveLabel={t('stk.fin.confirm')}
      summary={count ? { label: t('stk.fin.total'), value: money(total, lang) } : undefined}
      size="lg"
      onSubmit={() => (count ? onFinish(count) : undefined)}
      data-testid="finish-dialog"
    >
      <Stack gap="4">
        {todo > 0 && (
          <Alert.Root status="warning" size="sm">
            <Alert.Indicator />
            <Alert.Content>
              <Alert.Title>{t('stk.fin.todo', { n: number(todo, lang) })}</Alert.Title>
              <Alert.Description>{t('stk.fin.todoHint')}</Alert.Description>
            </Alert.Content>
          </Alert.Root>
        )}
        <chakra.div fontWeight="semibold">{t('stk.fin.diffs', { n: number(diffs.length, lang) })}</chakra.div>
        {diffs.length === 0 ? (
          <chakra.div color="ink.muted">{t('stk.fin.none')}</chakra.div>
        ) : (
          <Table.ScrollArea maxH={{ md: '72' }} borderWidth="1px" rounded="md">
            <Table.Root size="sm" stickyHeader data-testid="finish-diffs">
              <Table.Header>
                <Table.Row>
                  <Table.ColumnHeader>{t('stk.col.medicine')}</Table.ColumnHeader>
                  <Table.ColumnHeader hideBelow="md">{t('stk.col.batch')}</Table.ColumnHeader>
                  <Table.ColumnHeader textAlign="end" hideBelow="md">
                    {t('stk.col.system')}
                  </Table.ColumnHeader>
                  <Table.ColumnHeader textAlign="end">{t('stk.col.counted')}</Table.ColumnHeader>
                  <Table.ColumnHeader textAlign="end">{t('stk.col.diff')}</Table.ColumnHeader>
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {diffs.map(({ line, diff }) => (
                  <Table.Row key={line.key}>
                    <Table.Cell>
                      {medicineOf(line.sku).name}
                      {/* Phones: the batch and the system's number under the name, as their columns hide. */}
                      <chakra.div hideFrom="md" textStyle="xs" color="ink.muted">
                        <chakra.span fontFamily="mono">{line.batch}</chakra.span>
                        {` · ${t('stk.col.system')} ${number(line.system, lang)}`}
                      </chakra.div>
                    </Table.Cell>
                    <Table.Cell fontFamily="mono" hideBelow="md">
                      {line.batch}
                    </Table.Cell>
                    <Table.Cell textAlign="end" hideBelow="md">
                      {number(line.system, lang)}
                    </Table.Cell>
                    <Table.Cell textAlign="end">{number(line.counted ?? 0, lang)}</Table.Cell>
                    <Table.Cell textAlign="end" color="red.fg" fontWeight="semibold">
                      {signed(diff)}
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table.Root>
          </Table.ScrollArea>
        )}
      </Stack>
    </FormDialog>
  );
}
