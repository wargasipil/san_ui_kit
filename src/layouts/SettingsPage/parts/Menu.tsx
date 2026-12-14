import { chakra } from '@chakra-ui/react';
import { useId } from 'react';
import { useSettingsStyles } from '../context';
import type { SettingsSectionGroup } from '../sections';

export interface MenuProps {
  groups: readonly SettingsSectionGroup[];
  value: string | undefined;
  onSelect(value: string): void;
  label: string;
  // controls is the id of the content the menu switches.
  controls: string;
}

// Menu is the section menu from `md` on: groups under small uppercase
// headings, each section a button with its icon; the current one filled in
// the brand's soft colour (aria-current).
export function Menu({ groups, value, onSelect, label, controls }: MenuProps) {
  const styles = useSettingsStyles();
  const baseId = useId();
  return (
    <chakra.nav css={styles.menu} aria-label={label} data-testid="settings-menu">
      {groups.map((g, i) => {
        const headingId = `${baseId}-group-${i}`;
        return (
          <chakra.div key={i} css={styles.menuGroup}>
            {g.label && (
              <chakra.div id={headingId} css={styles.menuHeading}>
                {g.label}
              </chakra.div>
            )}
            <chakra.ul css={styles.menuList} aria-labelledby={g.label ? headingId : undefined}>
              {g.items.map((s) => (
                <li key={s.value}>
                  <chakra.button
                    type="button"
                    css={styles.menuItem}
                    aria-current={s.value === value ? 'page' : undefined}
                    aria-controls={controls}
                    onClick={() => onSelect(s.value)}
                    data-testid={`settings-menu-${s.value}`}
                  >
                    {s.icon}
                    <chakra.span css={styles.menuLabel}>{s.label}</chakra.span>
                  </chakra.button>
                </li>
              ))}
            </chakra.ul>
          </chakra.div>
        );
      })}
    </chakra.nav>
  );
}
