import { Badge, Button, chakra, Flex, Link } from '@chakra-ui/react';
import { notify, SettingsPage, useT } from '@wargasipil/san-ui-kit';
import { CameraIcon, LockIcon } from 'lucide-react';
import { useRef, useState } from 'react';
import type { Person } from '../data';
import type { ProfKey } from '../messages';
import { initials } from '../profile';

// AccountCard tops the profile: the photo (or the initials) with Change
// photo, the name, email and role, read-only, and a lock note saying who
// changes them: the owner on the Users page (usersHref links there), anyone
// else asks the owner.
export function AccountCard({ person, usersHref }: { person: Person; usersHref: string }) {
  const { t } = useT<ProfKey>();
  const file = useRef<HTMLInputElement>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const owner = person.role === 'owner';

  return (
    <SettingsPage.Card label={t('prof.account')} data-testid="prof-account">
      <Flex align="center" gap={{ base: '3', md: '4' }}>
        <chakra.span
          display="flex"
          alignItems="center"
          justifyContent="center"
          flexShrink={0}
          boxSize={{ base: '14', md: '16' }}
          rounded="full"
          overflow="hidden"
          bg="brand.subtle"
          color="brand.fg"
          textStyle="xl"
          fontWeight="bold"
          aria-hidden="true"
        >
          {photo ? <chakra.img src={photo} alt="" boxSize="full" objectFit="cover" /> : initials(person.name)}
        </chakra.span>
        <chakra.div flex="1" minW="0">
          <chakra.div fontWeight="semibold" textStyle="lg" truncate>
            {person.name}
          </chakra.div>
          <Flex align="center" gap="1.5" flexWrap="wrap" textStyle="sm" color="ink.muted">
            <chakra.span minW="0" maxW="full" truncate>
              {person.email}
            </chakra.span>
            <chakra.span aria-hidden="true" display={{ base: 'none', md: 'inline' }}>
              ·
            </chakra.span>
            <Badge size="sm" colorPalette="brand" variant="subtle">
              {t(`prof.role.${person.role}`)}
            </Badge>
          </Flex>
        </chakra.div>
        <Button size="sm" variant="outline" flexShrink={0} onClick={() => file.current?.click()}>
          <CameraIcon aria-hidden="true" />
          <chakra.span display={{ base: 'none', md: 'inline' }}>{t('prof.changePhoto')}</chakra.span>
          <chakra.span display={{ base: 'inline', md: 'none' }}>{t('prof.photoShort')}</chakra.span>
        </Button>
        <chakra.input
          ref={file}
          type="file"
          accept="image/*"
          display="none"
          aria-label={t('prof.changePhoto')}
          onChange={(e) => {
            const f = e.currentTarget.files?.[0];
            if (!f) return;
            setPhoto(URL.createObjectURL(f));
            notify(t('prof.photoChanged'), 'success');
          }}
        />
      </Flex>
      <Flex align="flex-start" gap="2" mt="4" textStyle="sm" color="ink.muted" data-testid="prof-lock">
        <chakra.span pt="0.5" flexShrink={0} display="inline-flex">
          <LockIcon size={14} aria-hidden="true" />
        </chakra.span>
        <chakra.span>
          {owner ? t('prof.lockOwner') : t('prof.lockOther')}{' '}
          {owner && (
            <Link href={usersHref} color="brand.fg" fontWeight="medium">
              {t('prof.openUsers')}
            </Link>
          )}
        </chakra.span>
      </Flex>
    </SettingsPage.Card>
  );
}
