import { Button, HStack, Stack, Text } from '@chakra-ui/react';
import { defineMessages, SanProvider, useColorMode, useT } from '@wargasipil/san-ui-kit';

// An app's own texts: tsc fails when id misses a key of en, or has an extra one.
const messages = defineMessages(
  {
    'inbox.title': 'Inbox',
    'inbox.unread': '{n} unread messages',
    'inbox.unread_one': '1 unread message',
    'inbox.markRead': 'Mark all as read',
  },
  {
    'inbox.title': 'Kotak masuk',
    'inbox.unread': '{n} pesan belum dibaca',
    'inbox.unread_one': '1 pesan belum dibaca',
    'inbox.markRead': 'Tandai semua sudah dibaca',
  },
);

type Key = keyof typeof messages.en;

function Inbox({ unread }: { unread: number }) {
  // useT<Key>() checks the keys you pass, the kit's own keys included.
  const { t, n } = useT<Key>();
  return (
    <Stack gap="1">
      <Text fontWeight="semibold">{t('inbox.title')}</Text>
      <Text fontSize="sm" color="ink.muted">
        {n('inbox.unread', unread)}
      </Text>
      <HStack mt="2">
        <Button size="xs" variant="outline">
          {t('inbox.markRead')}
        </Button>
        <Button size="xs" variant="ghost">
          {t('confirm.cancel')}
        </Button>
      </HStack>
    </Stack>
  );
}

export default function I18nDefineMessages() {
  // In an app, pass messages to the one SanProvider at the root. This example
  // nests a provider only because the docs site already has its own root; it
  // follows the site's language and colour mode.
  const { lang, setLang } = useT();
  const { setting, setColorMode } = useColorMode();
  return (
    <SanProvider
      messages={messages}
      lang={lang}
      onLangChange={setLang}
      colorMode={setting}
      onColorModeChange={setColorMode}
      toaster={false}
      confirmHost={false}
    >
      <HStack gap="10" align="start" wrap="wrap">
        <Inbox unread={1} />
        <Inbox unread={12} />
      </HStack>
    </SanProvider>
  );
}
