import { chakra } from '@chakra-ui/react';
import { Fragment } from 'react';
import { icons } from '../../../icons';
import { useImportUi } from '../context';
import { type ImportStep, importSteps, stepNumber } from '../logic';

const names = { pick: 'stepPick', check: 'stepCheck', done: 'stepDone' } as const;

// Steps is the numbered step track under the title (desktop): a circle with
// the step's number and its name, a short line to the next. Steps already
// done show a green check, the current one is brand. Screen readers hear the
// list with the current step marked (aria-current="step").
export function ImportSteps({ step }: { step: ImportStep }) {
  const { styles, texts } = useImportUi();
  const at = stepNumber(step);
  return (
    <chakra.ol css={styles.steps} aria-label={texts.text('steps')} data-testid="import-steps">
      {importSteps.map((s, i) => {
        const n = i + 1;
        const state = n < at ? 'complete' : n === at ? 'current' : 'upcoming';
        return (
          <Fragment key={s}>
            {i > 0 && <chakra.li aria-hidden css={styles.stepLine} />}
            <chakra.li css={styles.step} data-state={state} aria-current={state === 'current' ? 'step' : undefined}>
              <chakra.span css={styles.stepMark} aria-hidden>
                {state === 'complete' ? <icons.copied /> : n}
              </chakra.span>
              {texts.text(names[s])}
            </chakra.li>
          </Fragment>
        );
      })}
    </chakra.ol>
  );
}
