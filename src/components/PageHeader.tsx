import { Box, Flex, Heading, HStack, Link, Stack, Text } from '@chakra-ui/react';
import { ArrowLeftIcon } from 'lucide-react';
import type { MouseEvent, ReactNode } from 'react';
import { useT } from '../i18n/context';

// PageHeader is the top of a page: an optional back link, the title, a
// description and the page's actions on the right.

export interface PageBack {
  label?: ReactNode;
  href?: string;
  onClick?(event: MouseEvent<HTMLElement>): void;
}

export interface PageHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  back?: PageBack;
}

export function PageHeader({ title, description, actions, back }: PageHeaderProps) {
  const { t } = useT();
  return (
    <Stack gap="2" mb="6">
      {back && (
        <Box>
          <Link
            href={back.href ?? '#'}
            onClick={back.onClick}
            fontSize="sm"
            color="ink.muted"
            _hover={{ color: 'ink' }}
            data-testid="page-back"
          >
            <ArrowLeftIcon size={14} />
            {back.label ?? t('page.back')}
          </Link>
        </Box>
      )}
      <Flex gap="4" align={{ base: 'stretch', md: 'flex-start' }} direction={{ base: 'column', md: 'row' }}>
        <Stack gap="1" flex="1" minW="0">
          <Heading as="h1" size="xl" color="ink">
            {title}
          </Heading>
          {description && (
            <Text color="ink.muted" fontSize="sm">
              {description}
            </Text>
          )}
        </Stack>
        {actions && (
          <HStack gap="2" flexShrink={0} wrap="wrap">
            {actions}
          </HStack>
        )}
      </Flex>
    </Stack>
  );
}
