import { Link } from '@chakra-ui/react';
import { AppShell, DetailPage, FactList, formatHm, formatShortDate, StatusBadge, useT } from '@wargasipil/san-ui-kit';
import { CopyIcon, HandCoinsIcon, PrinterIcon, ReceiptTextIcon, SendIcon, ShoppingCartIcon, Undo2Icon } from 'lucide-react';
import { customerOf, exampleHref, type Rx, type Sale, saleItems, statusText, statusTone, Totals } from '../selling';
import type { OrdersKey } from '../messages';
import { paymentLines } from '../payment';
import type { SaleActions } from './RowMenu';
import { SaleLines } from './SaleLines';

export interface DetailViewProps {
  s: Sale;
  rx: Rx | undefined;
  actions: SaleActions;
  onBack(): void;
}

// DetailView is a sale's page: a document, one page without tabs (Detail
// pages rule 2): its lines on the left, Payment and Information on the
// right. The header's main action follows the sale's state: Print receipt
// when done, Record payment while unpaid, Continue at cashier for a draft;
// Send on WhatsApp beside it, Copy to cashier and Refund (red) in "...".
export function DetailView({ s, rx, actions, onBack }: DetailViewProps) {
  const { t, lang } = useT<OrdersKey>();
  const who = customerOf(s.customer);
  const print = { value: 'print', label: t('ord.print'), icon: <PrinterIcon />, onSelect: () => actions.print(s) };
  const main =
    s.status === 'unpaid'
      ? { value: 'receive', label: t('ord.receive'), icon: <HandCoinsIcon />, onSelect: () => actions.receive(s) }
      : s.status === 'draft'
        ? { value: 'continue', label: t('ord.continue'), icon: <ShoppingCartIcon />, onSelect: () => actions.duplicate(s) }
        : print;
  const wa = { value: 'wa', label: t('ord.sendWa'), icon: <SendIcon />, onSelect: () => actions.sendWa(s) };
  const more = [
    ...(s.status === 'unpaid' ? [print] : []),
    ...(s.status !== 'draft' ? [{ value: 'duplicate', label: t('ord.duplicate'), icon: <CopyIcon />, onSelect: () => actions.duplicate(s) }] : []),
    ...(s.status === 'done'
      ? [{ value: 'refund', label: t('ord.refund'), icon: <Undo2Icon />, destructive: true, onSelect: () => actions.refund(s) }]
      : []),
  ];
  const facts = [
    { label: t('ord.customer'), value: who?.name ?? t('ord.walkIn') },
    {
      label: t('ord.rx'),
      value: rx ? (
        <Link href={exampleHref('prescriptions', { no: rx.no })} color="brand.fg">
          {t('ord.rxLine', { no: rx.no, doctor: rx.doctor })}
        </Link>
      ) : (
        '—'
      ),
    },
    { label: t('ord.tax'), value: '—' },
    ...(s.refund
      ? [
          { label: t('ord.reason'), value: s.refund.reason },
          { label: t('ord.restocked'), value: s.refund.restock ? t('ord.yes') : t('ord.no') },
        ]
      : []),
  ];

  return (
    <AppShell.Page width="detail" back={{ onClick: onBack }}>
      <DetailPage.Root tabs={[]}>
        <DetailPage.Header
          back={{
            label: t('ord.back'),
            onClick: (e) => {
              e.preventDefault();
              onBack();
            },
          }}
          media={<ReceiptTextIcon />}
          title={s.no}
          status={<StatusBadge status={statusTone(s.status)} label={statusText(t, s.status)} />}
          subtitle={t('ord.subtitle', {
            date: formatShortDate(s.date, lang),
            time: formatHm(s.time),
            cashier: s.cashier,
            warehouse: s.warehouse,
          })}
          actions={{ main, others: s.status === 'draft' ? [] : [wa], more }}
        />
        <DetailPage.Document
          side={
            <>
              <DetailPage.Card title={t('ord.payment')} data-testid="card-payment">
                <Totals lines={paymentLines({ t, lang }, s)} />
              </DetailPage.Card>
              <DetailPage.Card title={t('ord.info')} data-testid="card-info">
                <FactList items={facts} />
              </DetailPage.Card>
            </>
          }
        >
          <DetailPage.Card title={t('ord.items')} count={saleItems(s)} data-testid="card-items">
            <SaleLines s={s} />
          </DetailPage.Card>
        </DetailPage.Document>
      </DetailPage.Root>
    </AppShell.Page>
  );
}
