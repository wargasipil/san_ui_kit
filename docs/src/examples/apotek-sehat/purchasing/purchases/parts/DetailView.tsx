import { Link } from '@chakra-ui/react';
import { AppShell, type DetailAction, DetailPage, formatShortDate, icons, StatusBadge, useT } from '@wargasipil/san-ui-kit';
import { ClipboardListIcon, CopyIcon, PrinterIcon, Undo2Icon, WalletIcon, CircleXIcon } from 'lucide-react';
import { type BuyOrder, owedOf, poStatus, supplierHref, supplierOf } from '../buying';
import { warehouseName } from '../data';
import type { PoKey } from '../messages';
import { canCancel, canReturn, nextAction } from '../status';
import { statusText, statusTone } from '../words';
import { actionIcons, runAction } from './FastButton';
import { LinesCard } from './LinesCard';
import { ReceiptsCard } from './ReceiptsCard';
import type { PoActions } from './RowMenu';
import { StatusTrack } from './StatusTrack';
import { TotalsCard } from './TotalsCard';

export interface DetailViewProps {
  o: BuyOrder;
  actions: PoActions;
  onBack(): void;
}

// DetailView is a PO's page: a document, one page without tabs (Detail pages
// rule 2). The five-step track on top, the medicines on the left, Total &
// payment and Receipts on the right. The solid main button follows the
// state (Send -> Receive goods -> Pay -> none); Pay sits beside it as an
// outline button while something is owed; "..." holds Edit (drafts), Return
// goods, Print PO, Duplicate and Cancel PO (red, it asks first).
export function DetailView({ o, actions, onBack }: DetailViewProps) {
  const { t, lang } = useT<PoKey>();
  const s = poStatus(o);
  const next = nextAction(o);
  const pay: DetailAction = { value: 'pay', label: t('po.act.pay'), icon: <WalletIcon />, onSelect: () => actions.pay(o) };
  const main: DetailAction | undefined = !next
    ? undefined
    : next === 'pay'
      ? pay
      : {
          value: next,
          label: next === 'send' ? t('po.act.send') : t('po.receiveGoods'),
          icon: actionIcons[next],
          onSelect: () => runAction(next, o, actions),
        };
  const more: DetailAction[] = [
    ...(s === 'draft' ? [{ value: 'edit', label: t('po.edit'), icon: <icons.edit />, onSelect: () => actions.edit(o) }] : []),
    ...(canReturn(o) ? [{ value: 'return', label: t('po.return'), icon: <Undo2Icon />, onSelect: () => actions.returnGoods(o) }] : []),
    { value: 'print', label: t('po.print'), icon: <PrinterIcon />, onSelect: () => actions.print(o) },
    { value: 'duplicate', label: t('po.duplicate'), icon: <CopyIcon />, onSelect: () => actions.duplicate(o) },
    ...(canCancel(o)
      ? [{ value: 'cancel', label: t('po.cancel'), icon: <CircleXIcon />, destructive: true, onSelect: () => actions.cancel(o) }]
      : []),
  ];
  const others = owedOf(o) > 0 && next !== 'pay' ? [pay] : [];
  const subtitle = (
    <>
      <Link href={supplierHref(o.supplier, 'bills')} color="brand.fg">
        {supplierOf(o.supplier).name}
      </Link>
      {t('po.subtitleRest', { date: formatShortDate(o.created, lang), who: o.createdBy, warehouse: warehouseName(o.warehouse) })}
    </>
  );

  return (
    <AppShell.Page width="detail" back={{ onClick: onBack }}>
      <DetailPage.Root tabs={[]}>
        <DetailPage.Header
          back={{
            label: t('po.back'),
            onClick: (e) => {
              e.preventDefault();
              onBack();
            },
          }}
          media={<ClipboardListIcon />}
          title={o.no}
          status={<StatusBadge status={statusTone(s)} label={s === 'partial' ? t('po.statusPartLong') : statusText(t, s)} />}
          subtitle={subtitle}
          actions={{ main, others, more }}
        />
        {s !== 'cancelled' && <StatusTrack o={o} />}
        <DetailPage.Document
          side={
            <>
              <DetailPage.Card title={t('po.totals')} data-testid="card-totals">
                <TotalsCard o={o} />
              </DetailPage.Card>
              <DetailPage.Card title={t('po.receipts')} data-testid="card-receipts">
                <ReceiptsCard o={o} />
              </DetailPage.Card>
            </>
          }
        >
          <DetailPage.Card title={t('po.lines')} count={o.lines.length} data-testid="card-lines">
            <LinesCard o={o} />
          </DetailPage.Card>
        </DetailPage.Document>
      </DetailPage.Root>
    </AppShell.Page>
  );
}
