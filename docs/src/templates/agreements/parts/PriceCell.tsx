import { chakra } from '@chakra-ui/react';
import { formatMoney, useT } from '@wargasipil/san-ui-kit';
import { type Agreement, overAgreed } from '../buying';
import type { AgrPageKey } from '../messages';
import { money } from '../words';

// OverLine is the small red line under an agreed price when the last
// purchase cost more: "last bought Rp 81.000 (+3.000)". Nothing otherwise.
export function OverLine({ a }: { a: Agreement }) {
  const { t, lang } = useT<AgrPageKey>();
  const over = overAgreed(a);
  if (0 >= over) return null;
  return (
    <chakra.span display="block" textStyle="xs" fontWeight="medium" color="red.fg" data-testid={`over-${a.id}`}>
      {t('agr.lastBought', { price: money(a.lastBought ?? 0, lang), diff: formatMoney(over, lang, { currency: '' }) })}
    </chakra.span>
  );
}

// PriceCell is the agreed price, bold, with the red line under it.
export function PriceCell({ a }: { a: Agreement }) {
  const { lang } = useT<AgrPageKey>();
  return (
    <chakra.span display="block" textAlign="end">
      <chakra.span display="block" fontWeight="semibold">
        {money(a.price, lang)}
      </chakra.span>
      <OverLine a={a} />
    </chakra.span>
  );
}
