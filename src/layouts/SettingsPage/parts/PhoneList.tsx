import { chakra } from '@chakra-ui/react';
import { icons } from '../../../icons';
import { useId } from 'react';
import { useSettingsStyles } from '../context';
import type { SettingsSectionGroup } from '../sections';

export interface PhoneListProps {
  groups: readonly SettingsSectionGroup[];
  onSelect(value: string): void;
  label: string;
}

// PhoneList is the phone's page of sections while none is open: a white
// rounded group under each heading, each row the section's icon, its label,
// its current value (muted) and a chevron; a row opens its section.
export function PhoneList({ groups, onSelect, label }: PhoneListProps) {
  const styles = useSettingsStyles();
  const baseId = useId();
  return (
    <chakra.nav css={styles.list} aria-label={label} data-testid="settings-list">
      {groups.map((g, i) => {
        const headingId = `${baseId}-group-${i}`;
        return (
          <chakra.div key={i} css={styles.listGroup}>
            {g.label && (
              <chakra.div id={headingId} css={styles.listHeading}>
                {g.label}
              </chakra.div>
            )}
            <chakra.ul css={styles.listBox} aria-labelledby={g.label ? headingId : undefined}>
              {g.items.map((s) => (
                <li key={s.value}>
                  <chakra.button
                    type="button"
                    css={styles.listItem}
                    onClick={() => onSelect(s.value)}
                    data-testid={`settings-open-${s.value}`}
                  >
                    {s.icon}
                    <chakra.span css={styles.listLabel}>{s.label}</chakra.span>
                    {s.summary !== undefined && s.summary !== null && s.summary !== '' && (
                      <chakra.span css={styles.listSummary} data-testid={`settings-summary-${s.value}`}>
                        {s.summary}
                      </chakra.span>
                    )}
                    <icons.next aria-hidden="true" />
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
