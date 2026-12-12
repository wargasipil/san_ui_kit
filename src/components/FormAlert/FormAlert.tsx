import { chakra, type HTMLChakraProps } from '@chakra-ui/react';
import { type ReactNode, type Ref, useRef } from 'react';
import { icons } from '../../icons';
import { useSlotStyles } from '../../theme/recipe';
import { useErrorFocus } from './focus';
import type { formAlertRecipe } from './FormAlert.recipe';

// FormAlert is a message at the top of a form: a wrong email or password, a
// locked account, a note about what saving will do. It uses the status
// palettes (error red, warning orange, success green, info blue) with the
// status icon of the kit's map. The text comes from the app.
//
//   <SanForm onSubmit={signIn}>
//     {error && <FormAlert>{error}</FormAlert>}
//     ...
//   </SanForm>
//
// An error alert is announced (role="alert") and takes the focus when it
// shows, after the form unlocks: the first field marked invalid gets it, else
// the alert itself. Other statuses are polite (role="status") and leave the
// focus alone. Field errors still belong next to their field
// (Field.ErrorText); a network failure is a toast, not an alert.
// Its looks are the `sanFormAlert` slot recipe.

export type FormAlertStatus = 'error' | 'warning' | 'success' | 'info';

const statusIcon = {
  error: icons.failed,
  warning: icons.warning,
  success: icons.passed,
  info: icons.info,
} as const;

export interface FormAlertProps extends Omit<HTMLChakraProps<'div'>, 'title'> {
  status?: FormAlertStatus;
  // title is an optional bold first line.
  title?: ReactNode;
  // focusOnShow moves the focus to the first invalid field (else the alert)
  // when the alert shows or its text changes; default true for errors.
  focusOnShow?: boolean;
  // icon replaces the status icon.
  icon?: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

export function FormAlert({ status = 'error', title, focusOnShow, icon, children, css, ref, ...rest }: FormAlertProps) {
  const styles = useSlotStyles<typeof formAlertRecipe>('sanFormAlert', { status });
  const own = useRef<HTMLDivElement>(null);
  const focus = focusOnShow ?? status === 'error';
  const key = focus ? `${textOf(title)}|${textOf(children)}` : undefined;
  useErrorFocus(own, key, true);
  const Icon = statusIcon[status];
  const loud = status === 'error' || status === 'warning';
  return (
    <chakra.div
      ref={(el: HTMLDivElement | null) => {
        own.current = el;
        if (typeof ref === 'function') ref(el);
        else if (ref) ref.current = el;
      }}
      role={loud ? 'alert' : 'status'}
      tabIndex={-1}
      data-status={status}
      data-form-alert=""
      css={[styles.root, css]}
      {...rest}
    >
      <chakra.span css={styles.indicator} aria-hidden>
        {icon ?? <Icon />}
      </chakra.span>
      <chakra.div css={styles.content}>
        {title && <chakra.div css={styles.title}>{title}</chakra.div>}
        {children && <chakra.div css={styles.description}>{children}</chakra.div>}
      </chakra.div>
    </chakra.div>
  );
}

// textOf turns the text parts of a node into a key, so the focus moves only
// when what the alert says changes (not on every render of the form).
function textOf(node: ReactNode): string {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number' || typeof node === 'bigint') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  return 'node';
}
