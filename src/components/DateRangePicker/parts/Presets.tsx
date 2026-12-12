import { Button, chakra, type SystemStyleObject } from '@chakra-ui/react';
import type { Texts } from '../../../i18n/context';
import type { RangePreset } from '../../../dates/presets';
import { pickerTexts, type PickerTexts } from '../../../dates/texts';

// Presets are the quick choices of the range picker: a list on the left of
// the desktop popup, chips above the month on phones. Each is a toggle button
// (aria-pressed marks the one the chosen days match).

export interface PresetsProps {
  presets: readonly RangePreset[];
  active: string | null;
  onPick(preset: RangePreset): void;
  variant: 'list' | 'chips';
  texts: Texts<PickerTexts>;
  styles: Record<'presets' | 'preset' | 'chips' | 'chip', SystemStyleObject>;
}

// labelOf is a preset's text: a kit text name, or the app's own words.
export function labelOf(preset: RangePreset, texts: Texts<PickerTexts>): string {
  return preset.label in pickerTexts ? texts.text(preset.label as PickerTexts) : preset.label;
}

export function Presets({ presets, active, onPick, variant, texts, styles }: PresetsProps) {
  if (presets.length === 0) return null;
  const list = variant === 'list';
  return (
    <chakra.div
      role="group"
      aria-label={texts.text('quickChoices')}
      css={list ? styles.presets : styles.chips}
      data-testid="range-presets"
    >
      {presets.map((p) => (
        <Button
          key={p.id}
          variant={list ? 'ghost' : 'outline'}
          size="sm"
          css={list ? styles.preset : styles.chip}
          aria-pressed={active === p.id}
          onClick={() => onPick(p)}
          data-preset={p.id}
        >
          {labelOf(p, texts)}
        </Button>
      ))}
    </chakra.div>
  );
}
