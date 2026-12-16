import { Box, Flex, HStack, Link, Progress, Stack, Text } from '@chakra-ui/react';
import { AppShell, DetailPage, FactList, formatShortDate, StatusBadge, useT } from '@wargasipil/san-ui-kit';
import { ClipboardPlusIcon, ShoppingCartIcon, XCircleIcon } from 'lucide-react';
import { rxTone } from '../filter';
import type { RxPageKey } from '../messages';
import { customerOf, exampleHref, givenOf, medicineOf, type Rx, rxStatus, unitText } from '../selling';

export interface DetailViewProps {
  rx: Rx;
  onFill(): void;
  onCancel(): void;
  onBack(): void;
}

// DetailView is a prescription's page: a document, one page without tabs
// (Detail pages rule 2): its medicines on the left, each with the dosage and
// how much has been given; the patient and the sales that filled it on the
// right. While active, Fill is the main action and Cancel prescription sits
// in "...", in red.
export function DetailView({ rx, onFill, onCancel, onBack }: DetailViewProps) {
  const { t, lang } = useT<RxPageKey>();
  const status = rxStatus(rx);
  const who = customerOf(rx.patient);
  const active = status === 'active';
  const g = givenOf(rx);
  return (
    <AppShell.Page width="detail" back={{ onClick: onBack }}>
      <DetailPage.Root tabs={[]}>
        <DetailPage.Header
          back={{
            label: t('rx.back'),
            onClick: (e) => {
              e.preventDefault();
              onBack();
            },
          }}
          media={<ClipboardPlusIcon />}
          title={rx.no}
          status={<StatusBadge status={rxTone(status)} label={t(`rx.status.${status}`)} />}
          subtitle={t('rx.subtitle', {
            doctor: rx.doctor,
            issued: formatShortDate(rx.issued, lang),
            until: formatShortDate(rx.validUntil, lang),
          })}
          actions={
            active
              ? {
                  main: { value: 'fill', label: t('rx.fill'), icon: <ShoppingCartIcon />, onSelect: onFill },
                  more: [{ value: 'cancel', label: t('rx.cancel'), icon: <XCircleIcon />, destructive: true, onSelect: onCancel }],
                }
              : undefined
          }
        />
        <DetailPage.Document
          side={
            <>
              <DetailPage.Card title={t('rx.patientCard')} data-testid="card-patient">
                <FactList
                  items={[
                    { label: t('rx.name'), value: who?.name ?? rx.patient },
                    { label: t('rx.age'), value: rx.age != null ? `${rx.age} ${t('rx.ageUnit')}` : '—' },
                    { label: t('rx.weight'), value: rx.weight != null ? `${rx.weight} ${t('rx.weightUnit')}` : '—' },
                    { label: t('rx.allergy'), value: rx.allergy ? <Text color="red.fg">{rx.allergy}</Text> : t('rx.allergyNone') },
                    { label: t('rx.phone'), value: who?.phone ?? '—' },
                  ]}
                />
              </DetailPage.Card>
              <DetailPage.Card title={t('rx.fills')} count={rx.fills.length || undefined} data-testid="card-fills">
                {rx.fills.length === 0 ? (
                  <Text textStyle="sm" color="ink.muted">
                    {t('rx.noFills')}
                  </Text>
                ) : (
                  <Stack gap="1.5">
                    {rx.fills.map((no) => (
                      <Link key={no} href={exampleHref('orders', { no })} color="brand.fg" textStyle="sm" fontFamily="mono">
                        {no}
                      </Link>
                    ))}
                  </Stack>
                )}
              </DetailPage.Card>
            </>
          }
        >
          <DetailPage.Card title={t('rx.medicines')} count={t('rx.givenOf', g)} data-testid="card-lines">
            {rx.lines.map((l) => {
              const m = medicineOf(l.sku);
              return (
                <Flex key={l.sku} justify="space-between" gap="4" py="2.5" borderTopWidth="1px" borderColor="border" _first={{ borderTopWidth: '0', pt: '0' }}>
                  <Box minW="0">
                    <Text>{m.name}</Text>
                    <Text textStyle="xs" color="ink.muted">
                      {l.use}
                    </Text>
                  </Box>
                  <HStack gap="3" flexShrink={0}>
                    <Progress.Root value={(l.given / l.qty) * 100} size="xs" w="16" colorPalette={l.given >= l.qty ? 'green' : 'brand'} hideBelow="md">
                      <Progress.Track rounded="full">
                        <Progress.Range />
                      </Progress.Track>
                    </Progress.Root>
                    <Text textStyle="sm" fontVariantNumeric="tabular-nums" color={l.given >= l.qty ? 'green.fg' : 'ink'}>
                      {t('rx.givenLine', { given: l.given, qty: l.qty, unit: unitText(t, m.unit) })}
                    </Text>
                  </HStack>
                </Flex>
              );
            })}
          </DetailPage.Card>
        </DetailPage.Document>
      </DetailPage.Root>
    </AppShell.Page>
  );
}
