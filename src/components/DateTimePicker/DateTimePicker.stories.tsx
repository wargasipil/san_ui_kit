import { Field, parseDate, Stack } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { DateTimePicker } from '@wargasipil/san-ui-kit';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import { Tx, useStoryArgs } from '../../../fixtures/storyText';

// DateTimePicker: a day and a time in one field and one picker. Desktop: the
// calendar with the hour and minute columns beside it. Phones: the calendar
// with a time row under it and a Choose button.

const meta = {
  title: 'Components/DateTimePicker',
  component: DateTimePicker,
  args: { onValueChange: fn() },
  // The English texts of the args show in the story's language.
  render: function Render(args) {
    return <DateTimePicker {...useStoryArgs(args)} />;
  },
  decorators: [
    (Story) => (
      <Stack maxW="sm" minH="36rem">
        <Field.Root>
          <Field.Label>
            <Tx k="story.picker.postAt" />
          </Field.Label>
          {Story()}
        </Field.Root>
      </Stack>
    ),
  ],
} satisfies Meta<typeof DateTimePicker>;

export default meta;
type Story = StoryObj<typeof meta>;
const phone = { viewport: { value: 'phone', isRotated: false } };
const desktop = { viewport: { value: 'desktop', isRotated: false } };
const at = new Date(2026, 11, 18, 20, 0);
const day = (root: HTMLElement, iso: string) =>
  root.querySelector(`[data-part="table-cell-trigger"][data-value="${iso}"]`) as HTMLElement;
const lastValue = (spy: unknown) => {
  const calls = (spy as { mock: { calls: [{ value: Date | null; iso: string | null }][] } }).mock.calls;
  return calls[calls.length - 1][0];
};

// Desktop: the columns sit beside the calendar; a day keeps the time, the minute closes the popup.
export const Desktop: Story = {
  globals: desktop,
  args: { defaultValue: at },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const input = c.getByLabelText('Post at');
    await expect(input).toHaveValue('Fri, 18 Dec 2026 · 20:00');
    await userEvent.click(c.getByRole('button', { name: 'Open calendar' }));
    const popup = await screen.findByTestId('date-time-picker-popup');
    const grid = within(popup).getByRole('grid', { name: 'December 2026' });
    const columns = within(popup).getByTestId('time-columns');
    await expect(columns.getBoundingClientRect().left).toBeGreaterThan(grid.getBoundingClientRect().right);
    await userEvent.click(day(popup, '2026-12-21'));
    await expect(lastValue(args.onValueChange).iso).toMatch(/^2026-12-21T20:00:00[+-]\d\d:\d\d$/);
    await userEvent.click(within(popup).getByRole('option', { name: 'Hour 09' }));
    await userEvent.click(within(popup).getByRole('option', { name: 'Minute 15' }));
    const v = lastValue(args.onValueChange).value as Date;
    await expect([v.getDate(), v.getHours(), v.getMinutes()]).toEqual([21, 9, 15]);
    await waitFor(() => expect(screen.queryByTestId('date-time-picker-popup')).toBeNull());
    await expect(input).toHaveValue('Mon, 21 Dec 2026 · 09:15');
  },
};

// Typing: "18/12 2010" is a day and a time; a day alone asks for the time.
export const Typing: Story = {
  globals: desktop,
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const input = c.getByLabelText('Post at');
    await userEvent.type(input, '18/12/26 2010');
    await expect(c.getByTestId('picker-line')).toHaveTextContent('Becomes Fri, 18 Dec 2026 · 20:10');
    await userEvent.keyboard('{Enter}');
    await expect(lastValue(args.onValueChange).iso).toMatch(/^2026-12-18T20:10:00/);
    await userEvent.clear(input);
    await userEvent.type(input, '31/6/26 2000');
    await expect(c.getByTestId('picker-line')).toHaveTextContent('June only has 30 days');
  },
};

// Phone: the time row's boxes open their column in place of the calendar; Choose uses both.
export const Phone: Story = {
  globals: phone,
  args: { defaultValue: at, label: 'Post at' },
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Open calendar' }));
    const sheet = await screen.findByTestId('date-time-picker-sheet');
    await userEvent.click(day(sheet, '2026-12-22'));
    const hourBox = within(sheet).getByRole('button', { name: 'Hour 20' });
    await expect(hourBox.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
    await userEvent.click(hourBox);
    await expect(within(sheet).queryByRole('grid')).toBeNull();
    await userEvent.click(within(sheet).getByRole('option', { name: 'Hour 07' }));
    await expect(within(sheet).getByRole('grid')).toBeVisible();
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await userEvent.click(within(sheet).getByRole('button', { name: 'Choose' }));
    const v = lastValue(args.onValueChange).value as Date;
    await expect([v.getDate(), v.getHours(), v.getMinutes()]).toEqual([22, 7, 0]);
  },
};

// Limits: past days blocked, times between 08:00 and 17:00 in steps of 30 minutes.
export const Limits: Story = {
  globals: desktop,
  args: {
    defaultValue: at,
    min: parseDate('2026-12-15'),
    minTime: '08:00',
    maxTime: '17:00',
    step: 30,
    defaultOpen: true,
  },
  play: async () => {
    const popup = await screen.findByTestId('date-time-picker-popup');
    await expect(day(popup, '2026-12-14')).toHaveAttribute('aria-disabled', 'true');
    await waitFor(() => expect(within(popup).getAllByRole('option', { name: /^Minute/ })).toHaveLength(2));
    await expect(within(popup).queryByRole('option', { name: 'Hour 18' })).toBeNull();
  },
};
