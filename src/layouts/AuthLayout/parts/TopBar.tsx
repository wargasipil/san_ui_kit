import { chakra, type SystemStyleObject } from '@chakra-ui/react';
import type { ReactNode } from 'react';
import { BackButton } from '../../../components/BackButton';
import { LanguageSwitch } from '../../../components/LanguageSwitch';
import { ThemeSwitch } from '../../../components/ThemeSwitch';

// TopBar is the row at the top of a sign-in page: the back arrow on the
// left (when the page has one), the language and theme switches on the
// right. There is no app shell on these pages: no menu, bell or account.
export function TopBar({
  back,
  switches,
  styles,
}: {
  back?: { href?: string; onClick?(): void };
  switches?: ReactNode;
  styles: Record<'top' | 'switches', SystemStyleObject>;
}) {
  return (
    <chakra.div css={styles.top} data-testid="auth-top">
      {back ? <BackButton href={back.href} onClick={back.onClick} /> : <chakra.span />}
      <chakra.div css={styles.switches}>
        {switches === undefined ? (
          <>
            <LanguageSwitch size="md" />
            <ThemeSwitch size="md" />
          </>
        ) : (
          switches
        )}
      </chakra.div>
    </chakra.div>
  );
}
