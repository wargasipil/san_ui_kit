import { chakra, type HTMLChakraProps } from '@chakra-ui/react';
import type { MouseEvent, ReactNode, Ref } from 'react';
import { icons } from '../../../icons';
import { type DetailActions, useDetail, useStyles } from '../context';
import { ActionButtons } from './ActionButtons';
import { CompactHeader } from './CompactHeader';
import { PhoneActions } from './PhoneActions';

export interface DetailBack {
  // label is the link's text ("All products"); "Back" when not given.
  label?: string;
  href?: string;
  onClick?(event: MouseEvent<HTMLAnchorElement>): void;
}

export interface DetailPageHeaderProps extends Omit<HTMLChakraProps<'div'>, 'title'> {
  // title is the thing's name, the page's h1.
  title: ReactNode;
  // back is the link to the list above the header.
  back?: DetailBack;
  // media is a picture (<img>) or a flat Lucide icon.
  media?: ReactNode;
  // status is the thing's status badge (StatusBadge), next to the name.
  status?: ReactNode;
  // subtitle is one identifying line: code, type, manufacturer.
  subtitle?: ReactNode;
  // actions: one solid main action, others outline, the rest in "...".
  actions?: DetailActions;
  ref?: Ref<HTMLDivElement>;
}

// Header is the top of a detail page (rule 1): the back link, the picture,
// the name with its status, one identifying line and the actions. When it
// scrolls away, its one-line form shows (rule 4); on phones inside AppShell
// its actions sit in the bottom action bar and the top bar's "..." (rule 9).
export function DetailPageHeader({ title, back, media, status, subtitle, actions, css, ...rest }: DetailPageHeaderProps) {
  const styles = useStyles();
  const { texts, headerRef } = useDetail();
  const hasActions = !!actions && (!!actions.main || (actions.others?.length ?? 0) + (actions.more?.length ?? 0) > 0);
  return (
    <chakra.div ref={headerRef} css={[styles.header, css]} data-testid="detail-header" {...rest}>
      {back && (
        <chakra.a href={back.href ?? '#'} css={styles.back} onClick={back.onClick} data-testid="detail-back">
          <icons.back aria-hidden />
          {back.label ?? texts.text('back')}
        </chakra.a>
      )}
      <chakra.div css={styles.headerMain}>
        {media && (
          <chakra.div css={styles.media} aria-hidden>
            {media}
          </chakra.div>
        )}
        <chakra.div css={styles.titleBlock}>
          <chakra.div css={styles.titleRow}>
            <chakra.h1 css={styles.title}>{title}</chakra.h1>
            {status}
          </chakra.div>
          {subtitle && <chakra.div css={styles.subtitle}>{subtitle}</chakra.div>}
        </chakra.div>
        {hasActions && (
          <chakra.div css={styles.actions} data-testid="detail-actions">
            <ActionButtons actions={actions} />
          </chakra.div>
        )}
      </chakra.div>
      {hasActions && <PhoneActions actions={actions} />}
      <CompactHeader title={title} media={media} status={status} actions={hasActions ? actions : undefined} />
    </chakra.div>
  );
}
