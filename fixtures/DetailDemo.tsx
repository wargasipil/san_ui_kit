import { Button, Text } from '@chakra-ui/react';
import {
  AppShell,
  DetailPage,
  type DetailTabTree,
  FactList,
  icons,
  StatusBadge,
  SummaryTiles,
  useT,
  type WarningItem,
} from '@wargasipil/san-ui-kit';
import {
  ArchiveIcon,
  ArrowLeftRightIcon,
  BarcodeIcon,
  BoxesIcon,
  ChartColumnIcon,
  ClipboardListIcon,
  FactoryIcon,
  LayersIcon,
  LayoutGridIcon,
  PercentIcon,
  PillIcon,
  PrinterIcon,
  ReceiptTextIcon,
  TagIcon,
  TruckIcon,
} from 'lucide-react';
import { type ReactNode, useMemo } from 'react';
import { DemoIcon, demoMenu } from './shell';
import type { StoryKey } from './storyMessages';
import type { StoryT } from './storyText';

// DetailDemo is a product's detail page for the DetailPage stories: the
// header, the warning bar, the grouped tabs and a long list to scroll, alone
// or inside AppShell. `cashier` hides Edit, the "..." menu and the Makers tab.

export interface DetailDemoProps {
  cashier?: boolean;
  shell?: boolean;
  defaultValue?: string;
  warnings?: boolean;
  onValueChange?(details: { value: string }): void;
}

export const sold = [28, 31, 25, 30, 34, 29, 27, 33, 30, 26, 32, 35, 28, 30, 29, 31, 27, 34, 33, 30];

export function detailTabs(t: StoryT, cashier: boolean): DetailTabTree {
  return [
    { value: 'summary', label: t('story.detail.summary'), icon: <LayoutGridIcon /> },
    {
      label: t('story.detail.prices'),
      tabs: [
        { value: 'units', label: t('story.detail.units'), icon: <TagIcon />, count: 3 },
        { value: 'bulk', label: t('story.detail.bulk'), icon: <LayersIcon />, count: 2 },
        { value: 'discounts', label: t('story.detail.discounts'), icon: <PercentIcon /> },
      ],
    },
    {
      label: t('story.detail.stock'),
      tabs: [
        { value: 'batches', label: t('story.detail.batches'), icon: <BoxesIcon />, count: 4, needsAction: true },
        { value: 'movements', label: t('story.detail.movements'), icon: <ArrowLeftRightIcon /> },
        { value: 'stocktakes', label: t('story.detail.stocktakes'), icon: <ClipboardListIcon /> },
      ],
    },
    {
      label: t('story.detail.history'),
      tabs: [
        { value: 'selling-price', label: t('story.detail.sellingPrice'), icon: <ReceiptTextIcon /> },
        { value: 'restock-price', label: t('story.detail.restockPrice'), icon: <TruckIcon /> },
        { value: 'sales', label: t('story.detail.sales'), icon: <ChartColumnIcon /> },
      ],
    },
    {
      label: t('story.detail.other'),
      tabs: [
        ...(cashier ? [] : [{ value: 'makers', label: t('story.detail.makers'), icon: <FactoryIcon />, count: 2 }]),
        { value: 'label', label: t('story.detail.label'), icon: <BarcodeIcon /> },
      ],
    },
  ];
}

export const detailWarnings = (t: StoryT): WarningItem[] => [
  {
    id: 'soon',
    severity: 'soon',
    text: t('story.detail.expiringSoon'),
    linkLabel: t('story.detail.seeBatches'),
    tab: 'batches',
  },
  {
    id: 'urgent',
    severity: 'urgent',
    text: t('story.detail.expiring'),
    linkLabel: t('story.detail.seeBatches'),
    tab: 'batches',
  },
];

function Page({ cashier = false, defaultValue, warnings = true, onValueChange }: DetailDemoProps) {
  const { t } = useT<StoryKey>();
  const tabs = useMemo(() => detailTabs(t, cashier), [t, cashier]);
  const values = tabs.flatMap((x) => ('tabs' in x ? x.tabs.map((y) => y.value) : [x.value]));
  return (
    <DetailPage.Root tabs={tabs} defaultValue={defaultValue} onValueChange={onValueChange}>
      <DetailPage.Header
        back={{ label: t('story.detail.allProducts'), onClick: (e) => e.preventDefault() }}
        media={<PillIcon />}
        title="Paracetamol 500 mg"
        status={<StatusBadge status="passed" size="sm" label={t('story.detail.active')} />}
        subtitle={t('story.detail.subtitle')}
        actions={{
          main: cashier ? undefined : { value: 'edit', label: t('story.detail.edit'), icon: <icons.edit /> },
          others: [{ value: 'print', label: t('story.detail.print'), icon: <PrinterIcon /> }],
          more: cashier
            ? []
            : [{ value: 'archive', label: t('story.detail.archive'), icon: <ArchiveIcon />, destructive: true }],
        }}
      />
      {warnings && <DetailPage.Warnings items={detailWarnings(t)} />}
      <DetailPage.Tabs>
        <DetailPage.Panel value="summary">
          <SummaryTiles.Root mb="4">
            <SummaryTiles.Tile label={t('story.detail.stockReady')} value="1.240" context={t('story.detail.lasts')} />
            <SummaryTiles.Tile
              label={t('story.detail.expiry')}
              value="10 Jan 2027"
              context={t('story.detail.expiryContext')}
              tone="danger"
            />
            <SummaryTiles.Tile
              label={t('story.detail.price')}
              value="Rp 1.200"
              context={t('story.detail.priceContext')}
            />
            <SummaryTiles.Tile
              label={t('story.detail.sold')}
              value="912"
              context={t('story.detail.soldContext')}
              chart={<SummaryTiles.Sparkline values={sold} label={t('story.detail.soldChart')} />}
            />
          </SummaryTiles.Root>
          <FactList
            title={t('story.detail.facts')}
            items={[
              { id: 'cost', label: t('story.detail.cost'), value: 'Rp 780' },
              { id: 'unit', label: t('story.detail.unit'), value: t('story.detail.tablet') },
            ]}
          />
          <LongList t={t} />
        </DetailPage.Panel>
        {values
          .filter((v) => v !== 'summary')
          .map((v) => (
            <DetailPage.Panel
              key={v}
              value={v}
              count={v === 'batches' ? t('story.detail.batchCount', { n: 4 }) : undefined}
              actions={
                v === 'batches' ? (
                  <Button size="sm" variant="outline">
                    <icons.add />
                    {t('story.detail.addBatch')}
                  </Button>
                ) : undefined
              }
            >
              <Text color="ink.muted">{t('story.detail.content')}</Text>
              <LongList t={t} />
            </DetailPage.Panel>
          ))}
      </DetailPage.Tabs>
    </DetailPage.Root>
  );
}

// LongList makes the page tall enough to scroll the header away.
function LongList({ t }: { t: StoryT }) {
  return (
    <>
      {Array.from({ length: 30 }, (_, i) => (
        <Text key={i} py="2" borderBottomWidth="1px" borderColor="border" textStyle="sm">
          {t('story.detail.row', { n: i + 1 })}
        </Text>
      ))}
    </>
  );
}

function Shell({ children }: { children: ReactNode }) {
  const { t } = useT<StoryKey>();
  const menu = useMemo(() => demoMenu(t), [t]);
  return (
    <AppShell.Root menu={menu} value="runs-all" sidebarStorageKey={null}>
      <AppShell.TopBar brand={<AppShell.Brand icon={<DemoIcon />}>San Tower</AppShell.Brand>} />
      <AppShell.Sidebar />
      <AppShell.Main>
        <AppShell.Page width="detail" back>
          {children}
        </AppShell.Page>
      </AppShell.Main>
      <AppShell.BottomBar />
    </AppShell.Root>
  );
}

export function DetailDemo({ shell = false, ...props }: DetailDemoProps) {
  return shell ? (
    <Shell>
      <Page {...props} />
    </Shell>
  ) : (
    <Page {...props} />
  );
}
