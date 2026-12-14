import { chakra } from '@chakra-ui/react';
import { useFormPage } from '../context';
import type { FormPageSection } from '../logic';

// NavLabel is a section's name in the list: its title, "(optional)" muted,
// and with errors "· 1 error" (the whole entry turns red).
export function NavLabel({ section, short = false }: { section: FormPageSection; short?: boolean }) {
  const { texts, styles } = useFormPage();
  return (
    <>
      {section.title}
      {section.optional && !short && (
        <>
          {' '}
          <chakra.span css={styles.navOptional}>{texts.text('optional')}</chakra.span>
        </>
      )}
      {section.errors > 0 && (
        <chakra.span css={styles.navErrors} data-testid="form-page-nav-errors">
          {' · '}
          {texts.count('errors', section.errors)}
        </chakra.span>
      )}
    </>
  );
}
