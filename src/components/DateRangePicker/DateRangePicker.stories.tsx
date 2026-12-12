import { Field, parseDate, Stack } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { DateRangePicker } from '@wargasipil/san-ui-kit';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import { Tx, useStoryArgs } from '../../../fixtures/storyText';

// DateRangePicker: a period. Desktop: quick choices on the left, two months,
// the summary and Cancel / Apply. Phones: chips, one month, the summary and Apply.

const meta = {
  title: 'Components/DateRangePicker',
  component: DateRangePicker,
  args: { onValueChange: fn() },
  // The English texts of the args show in the story's language.
  render: function Render(args) {
    return <DateRangePicker {...useStoryArgs(args)} />;
  },
  decorators: [
    (Story) => (
      <Stack maxW="sm" minH="34rem">
        <Field.Root>
          <Field.Label>
            <Tx k="story.picker.period" />
          </Field.Label>
          {Story()}
        </Field.Root>
      </Stack>
    ),
  ],
} satisfies Meta<typeof DateRangePicker>;

export default meta;
type Story = StoryObj<typeof meta>;
const phone = { viewport: { value: 'phone', isRotated: false } };
const desktop = { viewport: { value: 'desktop', isRotated: false } };
const nov14 = parseDate('2026-11-14');
// The last 30 days up to the real today (the quick choices work from the day the test runs).
const today = parseDate(new Date());
const last30 = [today.subtract({ days: 29 }), today];
const dec13 = parseDate('2026-12-13');
const day = (root: HTMLElement, iso: string) =>
  root.querySelector(`[data-part="table-cell-trigger"][data-value="${iso}"]`) as HTMLElement;

// Desktop: two months; the ends solid, the days between tinted; tapping the
// end before the start swaps them; Apply uses the period.
export const Desktop: Story = {
  globals: desktop,
  args: { defaultValue: [nov14, dec13] },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await expect(c.getByLabelText('Period')).toHaveValue('14 Nov – 13 Dec 2026');
    await userEvent.click(c.getByRole('button', { name: 'Open calendar' }));
    const popup = await screen.findByTestId('date-range-picker-popup');
    await expect(within(popup).getAllByRole('grid').map((g) => g.getAttribute('aria-label'))).toEqual([
      'November 2026',
      'December 2026',
    ]);
    await expect(within(popup).getByTestId('range-summary')).toHaveTextContent('14 Nov – 13 Dec 2026 · 30 days');
    await expect(day(popup, '2026-11-14')).toHaveAttribute('data-range-start');
    await expect(day(popup, '2026-12-01')).toHaveAttribute('data-in-range');
    // End first, then start: swapped.
    await userEvent.click(day(popup, '2026-12-20'));
    await expect(within(popup).getByTestId('range-summary')).toHaveTextContent('Now tap the last day');
    await userEvent.click(day(popup, '2026-12-07'));
    await expect(within(popup).getByTestId('range-summary')).toHaveTextContent('7 – 20 Dec 2026 · 14 days');
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await userEvent.click(within(popup).getByRole('button', { name: 'Apply' }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ iso: ['2026-12-07', '2026-12-20'], days: 14 }),
    );
    await waitFor(() => expect(screen.queryByTestId('date-range-picker-popup')).toBeNull());
  },
};

// Presets: the quick choices fill the calendar; Cancel leaves the value alone.
export const Presets: Story = {
  globals: desktop,
  args: { defaultOpen: true },
  play: async ({ args }) => {
    const popup = await screen.findByTestId('date-range-picker-popup');
    const group = within(popup).getByRole('group', { name: 'Quick choices' });
    await expect(within(group).getAllByRole('button').map((b) => b.textContent)).toEqual([
      'Today',
      'Yesterday',
      'Last 7 days',
      'Last 30 days',
      'This month',
      'Last month',
      'This year',
      'Custom',
    ]);
    await userEvent.click(within(group).getByRole('button', { name: 'Last 7 days' }));
    await expect(within(group).getByRole('button', { name: 'Last 7 days' })).toHaveAttribute('aria-pressed', 'true');
    await expect(within(popup).getByTestId('range-summary')).toHaveTextContent('7 days');
    await userEvent.click(within(popup).getByRole('button', { name: 'Cancel' }));
    await expect(args.onValueChange).not.toHaveBeenCalled();
  },
};

// AppPresets: an app's own quick choices.
export const AppPresets: Story = {
  globals: desktop,
  args: {
    defaultOpen: true,
    presets: [
      { id: 'week', label: 'This week', range: (t) => [t, t] },
      { id: 'custom', label: 'presetCustom', range: null },
    ],
  },
  play: async () => {
    const popup = await screen.findByTestId('date-range-picker-popup');
    const group = within(popup).getByRole('group', { name: 'Quick choices' });
    await expect(within(group).getAllByRole('button').map((b) => b.textContent)).toEqual(['This week', 'Custom']);
  },
};

// Typing: "13/12/26-1/12/26" is 1 to 13 December 2026; the end before the start swaps them.
// The field is focused without a click, so the popup stays shut and the test only times the typing.
export const Typing: Story = {
  globals: desktop,
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const input = c.getByLabelText('Period');
    input.focus();
    await userEvent.type(input, '13/12/26-1/12/26', { skipClick: true });
    await expect(c.getByTestId('picker-line')).toHaveTextContent('Becomes 1 – 13 Dec 2026 · Enter to use');
    await userEvent.keyboard('{Enter}');
    await expect(args.onValueChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ iso: ['2026-12-01', '2026-12-13'], days: 13 }),
    );
    await userEvent.clear(input);
    await userEvent.type(input, '1/6-31/6', { skipClick: true });
    await expect(c.getByTestId('picker-line')).toHaveTextContent('June only has 30 days');
  },
};

// Phone: chips above one month, the summary and Apply in the sheet's footer.
export const Phone: Story = {
  globals: phone,
  args: { defaultValue: last30, label: 'Period' },
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Open calendar' }));
    const sheet = await screen.findByTestId('date-range-picker-sheet');
    await expect(within(sheet).getAllByRole('grid')).toHaveLength(1);
    const chip = within(sheet).getByRole('button', { name: 'Last 30 days' });
    await expect(chip).toHaveAttribute('aria-pressed', 'true');
    await expect(chip.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
    await userEvent.click(within(sheet).getByRole('button', { name: 'This month' }));
    await userEvent.click(within(sheet).getByRole('button', { name: 'Apply' }));
    await expect(args.onValueChange).toHaveBeenCalledTimes(1);
  },
};
