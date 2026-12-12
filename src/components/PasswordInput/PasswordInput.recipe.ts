import { defineSlotRecipe } from '@chakra-ui/react';

// The looks of PasswordInput, registered in the kit's system as
// `sanPasswordInput`: the lock icon, the 44 px eye button at the end, and
// under the field the strength bar (red weak, orange fair, green strong) and
// the rule checklist (green once met, muted before).
export const passwordInputRecipe = defineSlotRecipe({
  className: 'san-password-input',
  slots: ['root', 'icon', 'end', 'toggle', 'input', 'meter', 'bar', 'segment', 'level', 'rules', 'rule', 'ruleIcon'],
  base: {
    root: { display: 'flex', flexDirection: 'column', gap: '2', w: 'full' },
    icon: { color: 'ink.muted', '& svg': { boxSize: '5' } },
    end: { pe: '0' },
    toggle: {
      h: 'full',
      minW: '11',
      color: 'ink.muted',
      rounded: 'l2',
      _hover: { color: 'ink', bg: 'transparent' },
      '& svg': { boxSize: '5' },
    },
    input: { bg: 'surface' },
    meter: {
      display: 'flex',
      flexDirection: 'column',
      gap: '1',
      '&[data-level=weak] [data-filled]': { bg: 'red.solid' },
      '&[data-level=fair] [data-filled]': { bg: 'orange.solid' },
      '&[data-level=strong] [data-filled], &[data-level=veryStrong] [data-filled]': { bg: 'green.solid' },
    },
    bar: { display: 'flex', gap: '1.5' },
    segment: { flex: '1', h: '1', rounded: 'full', bg: 'bg.emphasized', transition: 'background-color 0.2s' },
    level: { textStyle: 'xs', color: 'ink.muted', minH: '4' },
    rules: { display: 'flex', flexDirection: 'column', gap: '1', listStyle: 'none', m: '0', p: '0' },
    rule: {
      display: 'flex',
      alignItems: 'center',
      gap: '1.5',
      textStyle: 'xs',
      color: 'ink.muted',
      '&[data-passed]': { color: 'green.fg' },
    },
    ruleIcon: { display: 'inline-flex', '& svg': { boxSize: '3.5' } },
  },
});
