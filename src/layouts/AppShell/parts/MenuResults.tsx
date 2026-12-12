import { chakra } from '@chakra-ui/react';
import { Fragment, useMemo } from 'react';
import { useShell, useStyles } from '../context';
import { highlightParts, searchMenu } from '../menu';
import { MenuGroup } from './MenuGroup';
import { PageLink } from './PageLink';

// MenuResults shows the pages matching query, each with its parent above it;
// matches from every parent show at once (the one-open rule pauses).
export function MenuResults({ query, onNavigate }: { query: string; onNavigate?(): void }) {
  const styles = useStyles();
  const shell = useShell();
  const results = useMemo(() => searchMenu(shell.groups, query), [shell.groups, query]);
  if (results.length === 0) {
    return (
      <chakra.p css={styles.empty} role="status">
        {shell.texts.text('noResults', { q: query.trim() })}
      </chakra.p>
    );
  }
  return (
    <>
      {results.map(({ group, hits }) => (
        <MenuGroup key={group.key} group={group}>
          <chakra.ul css={styles.results}>
            {hits.map((hit) => (
              <li key={hit.item.value}>
                <PageLink item={hit.item} onNavigate={onNavigate} testId={`menu-result-${hit.item.value}`}>
                  <chakra.span css={styles.resultText}>
                    {hit.parent && <chakra.span css={styles.resultParent}>{hit.parent.label}</chakra.span>}
                    <span>
                      {highlightParts(hit.item.label, query).map((part, i) =>
                        part.match ? (
                          <chakra.mark key={i} css={styles.mark}>
                            {part.text}
                          </chakra.mark>
                        ) : (
                          <Fragment key={i}>{part.text}</Fragment>
                        ),
                      )}
                    </span>
                  </chakra.span>
                </PageLink>
              </li>
            ))}
          </chakra.ul>
        </MenuGroup>
      ))}
    </>
  );
}
