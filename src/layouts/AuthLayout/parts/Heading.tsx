import { chakra, type SystemStyleObject } from '@chakra-ui/react';
import type { ReactNode } from 'react';

// Heading is the top of the sign-in card: the app's logo, the page title (the
// page's one h1) and a short line under it. With an `icon` (a mail icon on
// "Check your email") it is centred, with the icon in a soft brand circle.
export function Heading({
  logo,
  icon,
  title,
  subtitle,
  styles,
}: {
  logo?: ReactNode;
  icon?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  styles: Record<'heading' | 'logo' | 'icon' | 'title' | 'subtitle', SystemStyleObject>;
}) {
  return (
    <chakra.div css={styles.heading} data-centered={icon ? '' : undefined}>
      {logo && <chakra.div css={styles.logo}>{logo}</chakra.div>}
      {icon && (
        <chakra.div css={styles.icon} aria-hidden>
          {icon}
        </chakra.div>
      )}
      <chakra.h1 css={styles.title}>{title}</chakra.h1>
      {subtitle && <chakra.p css={styles.subtitle}>{subtitle}</chakra.p>}
    </chakra.div>
  );
}
