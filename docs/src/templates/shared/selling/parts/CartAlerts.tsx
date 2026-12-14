import { Alert, Button, Stack } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import { FileTextIcon } from 'lucide-react';
import type { CartLine } from '../cart';
import type { Customer, Medicine } from '../data';
import type { Rx } from '../prescriptions';
import type { SellKey } from '../textsEn';
import { allergyText } from '../words';

export interface CartAlertsProps {
  customer: Customer | undefined;
  hits: readonly Medicine[];
  rxLines: readonly CartLine[];
  rx: Rx | null;
  onAttach(): void;
  onDetach(): void;
}

// CartAlerts are the bars over the cart lines: red when the customer is
// allergic to a medicine in the cart, amber while a prescription medicine
// has no prescription (with "Attach prescription (F5)"), and the attached
// prescription in blue with Remove.
export function CartAlerts({ customer, hits, rxLines, rx, onAttach, onDetach }: CartAlertsProps) {
  const { t, n } = useT<SellKey>();
  if (hits.length === 0 && rxLines.length === 0 && !rx) return null;
  return (
    <Stack gap="2" data-testid="pos-alerts">
      {customer?.allergy &&
        hits.map((m) => (
          <Alert.Root key={m.sku} status="error" size="sm" data-testid="pos-allergy">
            <Alert.Indicator />
            <Alert.Title fontWeight="normal">
              {t('sell.allergyHit', { name: m.name, allergy: allergyText(t, customer.allergy!) })}
            </Alert.Title>
          </Alert.Root>
        ))}
      {rx ? (
        <Alert.Root status="info" size="sm" alignItems="center" data-testid="pos-rx-attached">
          <Alert.Indicator>
            <FileTextIcon />
          </Alert.Indicator>
          <Alert.Title fontWeight="normal" flex="1">
            {t('sell.rxAttached', { no: rx.no, doctor: rx.doctor })}
          </Alert.Title>
          <Button size="xs" variant="ghost" onClick={onDetach}>
            {t('sell.rxDetach')}
          </Button>
        </Alert.Root>
      ) : (
        rxLines.length > 0 && (
          <Alert.Root status="warning" size="sm" alignItems="center" data-testid="pos-rx-needed">
            <Alert.Indicator>
              <FileTextIcon />
            </Alert.Indicator>
            <Alert.Title fontWeight="normal" flex="1">
              {n('sell.rxNeeded', rxLines.length)}
            </Alert.Title>
            <Button size="xs" variant="plain" color="brand.fg" fontWeight="semibold" onClick={onAttach} data-testid="pos-attach-rx">
              {t('sell.rxAttach')}
            </Button>
          </Alert.Root>
        )
      )}
    </Stack>
  );
}
