import { chakra, type HTMLChakraProps } from '@chakra-ui/react';
import type { ReactNode, Ref } from 'react';
import { useSlotStyles } from '../../theme/recipe';
import type { authLayoutRecipe } from './AuthLayout.recipe';
import { Heading } from './parts/Heading';
import { TopBar } from './parts/TopBar';

// AuthLayout is the frame of the sign-in pages (login, register, forgot
// password, complete your account). There is no app shell. On desktop and
// tablet the content sits in a centred card (about 400 px) on the page
// background; on phones the same content fills the width, with the footer
// at the bottom of the screen. The language and theme switches sit at the
// top right, the back arrow (when given) at the top left.
//
//   <AuthLayout
//     logo={<AppIcon />}
//     title="Sign in"
//     subtitle="Welcome back to San Tower."
//     footer={<>No account yet? <Link href="/register">Register</Link></>}
//   >
//     <SanForm onSubmit={signIn}> ... </SanForm>
//     <GoogleSignIn clientId={clientId} onCredential={withGoogle} />
//   </AuthLayout>
//
// `progress` (a StepBar) goes above the title, `icon` centres the heading
// under a soft circle. Its looks are the `sanAuthLayout` slot recipe.

export interface AuthLayoutProps extends Omit<HTMLChakraProps<'div'>, 'title'> {
  title: ReactNode;
  subtitle?: ReactNode;
  // logo is the app's own icon (the kit ships none).
  logo?: ReactNode;
  // icon centres the heading under this icon (for a status step).
  icon?: ReactNode;
  // progress shows above the heading, for a flow of steps (StepBar).
  progress?: ReactNode;
  // backHref or onBack shows the back arrow at the top left.
  backHref?: string;
  onBack?(): void;
  // switches replaces the language and theme switches; null hides them.
  switches?: ReactNode;
  // footer is the line under the card ("No account yet? Register").
  footer?: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

export function AuthLayout({
  title,
  subtitle,
  logo,
  icon,
  progress,
  backHref,
  onBack,
  switches,
  footer,
  children,
  css,
  ...rest
}: AuthLayoutProps) {
  const styles = useSlotStyles<typeof authLayoutRecipe>('sanAuthLayout');
  const back = backHref || onBack ? { href: backHref, onClick: onBack } : undefined;
  return (
    <chakra.div css={[styles.root, css]} data-testid="auth-layout" {...rest}>
      <TopBar back={back} switches={switches} styles={styles} />
      <chakra.main css={styles.main}>
        <chakra.div css={styles.card}>
          {progress && <chakra.div css={styles.progress}>{progress}</chakra.div>}
          <Heading logo={logo} icon={icon} title={title} subtitle={subtitle} styles={styles} />
          <chakra.div css={styles.body}>{children}</chakra.div>
          {footer && <chakra.div css={styles.footer}>{footer}</chakra.div>}
        </chakra.div>
      </chakra.main>
    </chakra.div>
  );
}
