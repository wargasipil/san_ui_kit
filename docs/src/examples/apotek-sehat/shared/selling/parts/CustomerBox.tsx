import { Button, chakra, Flex, Text } from '@chakra-ui/react';
import { Avatar, useT } from '@wargasipil/san-ui-kit';
import { UserPlusIcon } from 'lucide-react';
import { type Customer, initials } from '../data';
import type { SellKey } from '../textsEn';
import { allergyText } from '../words';

// CustomerBox is the top of the cart: who buys (the avatar, the name, BPJS
// and the allergy), or "Walk-in customer", with Change / Pick (F4).
export function CustomerBox({ customer, onPick }: { customer: Customer | undefined; onPick(): void }) {
  const { t } = useT<SellKey>();
  const facts = customer ? [customer.bpjs && t('sell.bpjs'), customer.allergy && allergyText(t, customer.allergy)] : [];
  return (
    <Flex align="center" gap="3" data-testid="pos-customer" role="group" aria-label={t('sell.customerBox')}>
      <Avatar
        size="sm"
        icon={
          customer ? (
            <chakra.span textStyle="xs" fontWeight="bold">
              {initials(customer.name)}
            </chakra.span>
          ) : undefined
        }
      />
      <Flex direction="column" flex="1" minW="0">
        <Text fontWeight="semibold" truncate>
          {customer?.name ?? t('sell.walkIn')}
        </Text>
        <Text textStyle="xs" color="ink.muted" truncate>
          {customer ? facts.filter(Boolean).join(' · ') || customer.phone : t('sell.walkInHint')}
        </Text>
      </Flex>
      <Button size="sm" variant="outline" onClick={onPick} data-testid="pos-pick-customer">
        <UserPlusIcon />
        {customer ? t('sell.change') : t('sell.pick')}
      </Button>
    </Flex>
  );
}
