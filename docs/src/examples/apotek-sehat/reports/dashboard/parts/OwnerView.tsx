import { Grid, SimpleGrid } from '@chakra-ui/react';
import { AppShell, PageHeader, useT } from '@wargasipil/san-ui-kit';
import { ShoppingCartIcon } from 'lucide-react';
import { dateLine, greetingOf, hrefOf } from '../dashboard';
import { activity, clock, ownerNumbers, ownerTodos, type Period } from '../data';
import { number, qtyKey, shortMoney } from '../format';
import type { SdKey } from '../messages';
import { LineList } from './LineList';
import { OwnerTiles } from './OwnerTiles';
import { Panel } from './Panel';
import { PeriodMenu } from './PeriodMenu';
import { TodoList } from './TodoList';
import { WeekChart } from './WeekChart';

export interface OwnerViewProps {
  period: Period;
  onPeriod(period: Period): void;
  phone: boolean;
  // shop is the shop's name for the line under the greeting.
  shop: string;
  // day is today's weekday name ("Senin").
  day: string;
}

// OwnerView is the owner's (and an admin's) dashboard: the greeting with the
// period and the solid Open cashier; the four tiles; the 7-day chart next to
// Needs action; then best sellers, per cashier and recent activity. On a
// phone Needs action comes before the chart (people act first), the top bar
// shows the page title (the greeting hides) and Open cashier as its cart
// icon; the period button stays on the page, where it names what the tiles
// count.
export function OwnerView({ period, onPeriod, phone, day, shop }: OwnerViewProps) {
  const words = useT<SdKey>();
  const { t, lang } = words;
  const n = ownerNumbers[period];
  const when = t(`sd.when.${period}`);
  const date = dateLine(lang, !phone);

  return (
    <>
      <PageHeader.Root>
        <PageHeader.Title>{t(`sd.greet.${greetingOf(clock.hour)}`, { name: 'Rina' })}</PageHeader.Title>
        <PageHeader.Description>
          {phone ? t('sd.ownerLinePhone', { date }) : t('sd.ownerLine', { shop, date })}
        </PageHeader.Description>
        <PageHeader.Actions>
          <PeriodMenu value={period} onChange={onPeriod} />
          {/* Open cashier is not an add, so phones show it as the top bar's cart icon, not the round + button. */}
          <AppShell.PageActions
            phone="top"
            main={{ value: 'pos', label: t('sd.openPos'), icon: <ShoppingCartIcon />, href: hrefOf({ page: 'pos' }) }}
          />
        </PageHeader.Actions>
      </PageHeader.Root>

      <OwnerTiles numbers={n} period={period} day={day} phone={phone} />

      <Grid templateColumns={{ base: '1fr', lg: '3fr 2fr' }} gap="4" mt="4">
        <Panel
          title={t('sd.chart.week')}
          link={phone ? undefined : { label: t('sd.chart.analytics'), href: hrefOf({ page: 'analytics', params: { view: 'daily' } }) }}
          order={{ base: 2, lg: 1 }}
        >
          <WeekChart phone={phone} day={day} />
        </Panel>
        <Panel title={t('sd.todo.title')} order={{ base: 1, lg: 2 }}>
          <TodoList todos={ownerTodos} />
        </Panel>
      </Grid>

      <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap="4" mt="4">
        <Panel title={t('sd.best.title', { when })}>
          <LineList
            testId="best-sellers"
            lines={n.best.map((b) => ({
              id: b.sku,
              label: b.name,
              value: t(qtyKey(b.unit), { n: number(words, b.qty) }),
              href: hrefOf({ page: 'product-detail', params: { sku: b.sku } }),
            }))}
          />
        </Panel>
        <Panel title={t('sd.cashiers.title', { when })}>
          <LineList
            testId="per-cashier"
            lines={n.cashiers.map((c) => {
              const v = { money: shortMoney(words, c.total), n: number(words, c.count), name: c.name };
              return {
                id: c.name,
                label: c.name,
                value: t('sd.cashiers.row', v),
                spoken: t('sd.cashiers.label', v),
                href: hrefOf({ page: 'analytics', params: { view: 'users' } }),
              };
            })}
          />
        </Panel>
        <Panel title={t('sd.activity.title')}>
          <LineList
            quiet
            testId="activity"
            lines={activity.map((a) => ({
              id: a.id,
              label: t(`sd.act.${a.kind}`, { who: a.who, what: a.what }),
              value: a.time,
              href: hrefOf(a.link),
            }))}
          />
        </Panel>
      </SimpleGrid>
    </>
  );
}
