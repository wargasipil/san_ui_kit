import { FactList, formatShortDate, useT } from '@wargasipil/san-ui-kit';
import type { DemoKey } from '../demoMessages';

export default function FactListBasic() {
  const { t, lang } = useT<DemoKey>();
  const restocked = formatShortDate({ year: 2026, month: 12, day: 2 }, lang);
  return (
    <FactList
      w="full"
      maxW="md"
      title={t('demo.facts.title')}
      items={[
        { id: 'cost', label: t('demo.facts.cost'), value: 'Rp 780' },
        { id: 'restock', label: t('demo.facts.restock'), value: `${restocked} · PT Contoh Medika` },
        { id: 'unit', label: t('demo.facts.unit'), value: t('demo.facts.tablet') },
        { id: 'sold', label: t('demo.facts.lastSold'), value: t('demo.facts.today') },
      ]}
    />
  );
}
