import { Button, Stack, Text, useBreakpointValue } from '@chakra-ui/react';
import { DetailPage, useT } from '@wargasipil/san-ui-kit';
import { ChevronDownIcon, ChevronUpIcon } from 'lucide-react';
import { useState } from 'react';
import type { User } from '../data';
import type { UserKey } from '../messages';
import { firstName } from '../words';
import { AccessMatrix } from './AccessMatrix';
import { RoleRights } from './RoleRights';

// A mark that stands for the role in the lead line, so the role can be bold
// wherever the language puts it.
const ROLE = '\u0001';

// AccessPanel is the Role & access tab: a line saying the person's role and
// that access follows it (changed with Edit), then the read-only matrix of
// every role's rights with the person's role column tinted. On phones it
// shows the person's own role as a list, and "Compare roles" opens the full
// matrix, which scrolls sideways.
export function AccessPanel({ u }: { u: User }) {
  const { t } = useT<UserKey>();
  const phone = useBreakpointValue({ base: true, md: false }, { ssr: false }) ?? false;
  const [compare, setCompare] = useState(false);
  const role = t(`user.role.${u.role}`);
  const [before, after] = t('user.access.lead', { name: firstName(u.name), role: ROLE }).split(ROLE);

  return (
    <DetailPage.Panel value="access">
      <Text color="ink.muted" mb="4" data-testid="access-lead">
        {before}
        <Text as="b" color="ink">
          {role}
        </Text>
        {after}
      </Text>
      {phone ? (
        <Stack gap="3">
          <RoleRights role={u.role} />
          <Button
            variant="outline"
            alignSelf="start"
            aria-expanded={compare}
            onClick={() => setCompare((c) => !c)}
            data-testid="compare-roles"
          >
            {compare ? <ChevronUpIcon /> : <ChevronDownIcon />}
            {t('user.access.compare')}
          </Button>
          {compare && <AccessMatrix role={u.role} />}
        </Stack>
      ) : (
        <AccessMatrix role={u.role} />
      )}
    </DetailPage.Panel>
  );
}
