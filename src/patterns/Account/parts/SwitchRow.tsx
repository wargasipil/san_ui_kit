import { chakra, Switch } from '@chakra-ui/react';
import { useAccountStyles } from '../styles';
import type { AccountNotificationChangeDetails, AccountNotificationType } from '../types';

// SwitchRow switches one notification type on or off.
export function SwitchRow({
  type,
  onChange,
}: {
  type: AccountNotificationType;
  onChange?(details: AccountNotificationChangeDetails): void;
}) {
  const styles = useAccountStyles();
  return (
    <Switch.Root
      css={styles.row}
      colorPalette="brand"
      checked={type.enabled}
      onCheckedChange={(e) => onChange?.({ value: type.value, enabled: e.checked })}
      data-testid={`account-switch-${type.value}`}
    >
      <Switch.HiddenInput />
      {type.icon && (
        <chakra.span css={styles.rowIcon} aria-hidden>
          {type.icon}
        </chakra.span>
      )}
      <Switch.Label css={styles.rowLabel}>{type.label}</Switch.Label>
      <Switch.Control>
        <Switch.Thumb />
      </Switch.Control>
    </Switch.Root>
  );
}
