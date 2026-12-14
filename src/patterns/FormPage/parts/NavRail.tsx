import { chakra } from '@chakra-ui/react';
import { useFormPage } from '../context';
import { NavLabel } from './NavLabel';

// NavRail is the section list on the left (from `md` on): a thin rail with
// one entry per section; the section in view is brand and bold. A click
// scrolls to the section and moves the focus to its title.
export function NavRail() {
  const { sections, active, goTo, texts, styles } = useFormPage();
  return (
    <chakra.nav css={styles.nav} aria-label={texts.text('sections')} data-testid="form-page-nav">
      <chakra.ul css={styles.navList}>
        {sections.map((s) => (
          <li key={s.id}>
            <chakra.button
              type="button"
              css={styles.navItem}
              aria-current={s.id === active ? 'location' : undefined}
              data-errors={s.errors > 0 ? '' : undefined}
              onClick={() => goTo(s.id)}
              data-testid={`form-page-nav-${s.id}`}
            >
              <NavLabel section={s} />
            </chakra.button>
          </li>
        ))}
      </chakra.ul>
    </chakra.nav>
  );
}
