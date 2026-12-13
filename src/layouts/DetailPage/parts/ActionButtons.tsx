import { Button, IconButton } from '@chakra-ui/react';
import type { DetailAction, DetailActions } from '../context';
import { useDetail } from '../context';
import { DetailMoreMenu } from './MoreMenu';

interface ActionButtonsProps {
  actions: DetailActions;
  // compact draws the other actions as icon buttons (the one-line header).
  compact?: boolean;
}

// content is an action's icon and label, inside a link when it has an href.
function content(a: DetailAction, iconOnly: boolean) {
  const inner = iconOnly ? (
    a.icon
  ) : (
    <>
      {a.icon}
      {a.label}
    </>
  );
  return a.href ? <a href={a.href}>{inner}</a> : inner;
}

// ActionButtons are the header's actions from `md` on: the other actions as
// outline buttons, then the one solid main action, then the "..." menu.
export function ActionButtons({ actions, compact = false }: ActionButtonsProps) {
  const { texts } = useDetail();
  const prefix = compact ? 'compact' : 'detail';
  const more = actions.more ?? [];
  return (
    <>
      {(actions.others ?? []).map((a) => {
        const iconOnly = compact && a.icon !== undefined;
        const Comp = iconOnly ? IconButton : Button;
        return (
          <Comp
            key={a.value}
            asChild={!!a.href}
            variant="outline"
            size="sm"
            disabled={a.disabled}
            aria-label={iconOnly ? a.label : undefined}
            title={iconOnly ? a.label : undefined}
            onClick={() => a.onSelect?.()}
            data-testid={`${prefix}-action-${a.value}`}
          >
            {content(a, iconOnly)}
          </Comp>
        );
      })}
      {actions.main && (
        <Button
          asChild={!!actions.main.href}
          colorPalette="brand"
          size="sm"
          disabled={actions.main.disabled}
          onClick={() => actions.main?.onSelect?.()}
          data-testid={`${prefix}-main-action`}
        >
          {content(actions.main, false)}
        </Button>
      )}
      {more.length > 0 && <DetailMoreMenu actions={more} label={texts.text('more')} testId={`${prefix}-more`} />}
    </>
  );
}
