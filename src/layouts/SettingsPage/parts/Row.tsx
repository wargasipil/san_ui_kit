import { chakra, type HTMLChakraProps } from '@chakra-ui/react';
import { type ReactNode, type Ref, useId } from 'react';
import { useSettingsStyles } from '../context';

export interface SettingsPageRowProps extends Omit<HTMLChakraProps<'div'>, 'title'> {
  // label is the setting's name, in bold.
  label: ReactNode;
  // help is the muted line that says what it does.
  help?: ReactNode;
  // error is the message of a value that cannot be saved, in red under the
  // control (the field itself should be marked invalid too).
  error?: ReactNode;
  // htmlFor makes the label a <label> of that control (an input, a select).
  // Without it the label gets labelId (or its own id), for a group
  // (aria-labelledby) such as a segmented control or a switch.
  htmlFor?: string;
  labelId?: string;
  // inline keeps the label on the left of the control on phones too, for a
  // small control such as a switch (from `md` on every row is side by side).
  inline?: boolean;
  ref?: Ref<HTMLDivElement>;
}

// Row is one setting: from `md` on its label and help on the left and the
// control (children) on the right (two fifths to three), a thin line above;
// on phones the label above the control and the help under it.
export function SettingsPageRow({
  label,
  help,
  error,
  htmlFor,
  labelId,
  inline = false,
  children,
  css,
  ...rest
}: SettingsPageRowProps) {
  const styles = useSettingsStyles();
  const own = useId();
  const id = labelId ?? `${own}-label`;
  return (
    <chakra.div
      css={[styles.row, css]}
      data-testid="settings-row"
      data-invalid={error ? '' : undefined}
      data-inline={inline ? '' : undefined}
      {...rest}
    >
      {htmlFor ? (
        <chakra.label id={id} htmlFor={htmlFor} css={styles.rowLabel}>
          {label}
        </chakra.label>
      ) : (
        <chakra.div id={id} css={styles.rowLabel}>
          {label}
        </chakra.div>
      )}
      {help && <chakra.div css={styles.rowHelp}>{help}</chakra.div>}
      <chakra.div css={styles.rowControl}>{children}</chakra.div>
      {error && (
        <chakra.div css={styles.rowError} role="alert" data-testid="settings-row-error">
          {error}
        </chakra.div>
      )}
    </chakra.div>
  );
}
