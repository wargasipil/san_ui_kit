import { Field, parseDate, Stack } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { DatePicker } from '@wargasipil/san-ui-kit';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import { Tx, useStoryArgs } from '../../../fixtures/storyText';

// DatePicker: one day. The field takes typing (day first) with a result line;
// the calendar opens as a popup on desktop and as a bottom sheet on phones.
// Monday first, Sundays and holidays red, blocked days faded.

const meta = {
  title: 'Components/DatePicker',
  component: DatePicker,
  args: { onValueChange: fn() },
  // The English texts of the args show in the story's language.
  render: function Render(args) {
    return <DatePicker {...useStoryArgs(args)} />;
  },
  decorators: [
    (Story) => (
      <Stack maxW="sm" minH="34rem">
        <Field.Root>
          <Field.Label>
            <Tx k="story.picker.postDate" />
          </Field.Label>
          {Story()}
        </Field.Root>
      </Stack>
    ),
  ],
} satisfies Meta<typeof DatePicker>;

export default meta;
type Story = StoryObj<typeof meta>;
const phone = { viewport: { value: 'phone', isRotated: false } };
const desktop = { viewport: { value: 'desktop', isRotated: false } };
const dec18 = parseDate('2026-12-18');
// day is the button of a day in the calendar (its table cell carries data-value too).
const day = (root: HTMLElement, iso: string) =>
  root.querySelector(`[data-part="table-cell-trigger"][data-value="${iso}"]`) as HTMLElement;

// Desktop: the button opens the popup on the chosen month, Monday first,
// Sunday red; a click on a day chooses it and closes the popup.
export const Desktop: Story = {
  globals: desktop,
  args: { defaultValue: dec18, holidays: ['2026-12-25'] },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const input = c.getByLabelText('Post date');
    await expect(input).toHaveValue('Fri, 18 Dec 2026');
    await userEvent.click(c.getByRole('button', { name: 'Open calendar' }));
    const popup = await screen.findByTestId('date-picker-popup');
    const grid = within(popup).getByRole('grid', { name: 'December 2026' });
    // The weekday row is hidden from screen readers (each day's label names its weekday).
    const heads = [...grid.querySelectorAll('th')];
    await expect(heads.map((h) => h.textContent)).toEqual(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
    await expect(heads[6]).toHaveAttribute('data-sunday');
    await expect(day(popup, '2026-12-18')).toHaveAttribute('data-selected');
    await expect(day(popup, '2026-12-13')).toHaveAttribute('data-sunday');
    await expect(day(popup, '2026-12-25')).toHaveAttribute('data-holiday');
    await expect(day(popup, '2026-12-25')).toHaveAccessibleName('Friday, 25 December 2026, holiday');
    await waitFor(() => expect(document.activeElement).toHaveAttribute('data-value', '2026-12-18'));
    await userEvent.click(day(popup, '2026-12-22'));
    await expect(args.onValueChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ iso: '2026-12-22', value: expect.objectContaining({ day: 22 }) }),
    );
    await waitFor(() => expect(screen.queryByTestId('date-picker-popup')).toBeNull());
    await expect(input).toHaveValue('Tue, 22 Dec 2026');
  },
};

// Keyboard: Down opens the calendar on the chosen day; the arrows move; Enter chooses.
export const Keyboard: Story = {
  globals: desktop,
  args: { defaultValue: dec18 },
  play: async ({ canvasElement, args }) => {
    const input = within(canvasElement).getByLabelText('Post date');
    input.focus();
    await userEvent.keyboard('{ArrowDown}');
    await waitFor(() => expect(document.activeElement).toHaveAttribute('data-value', '2026-12-18'));
    await userEvent.keyboard('{ArrowRight}{ArrowDown}');
    await waitFor(() => expect(document.activeElement).toHaveAttribute('data-value', '2026-12-26'));
    await userEvent.keyboard('{Enter}');
    await expect(args.onValueChange).toHaveBeenLastCalledWith(expect.objectContaining({ iso: '2026-12-26' }));
  },
};

// Typing: "30/6/26" shows what it becomes; Enter uses it.
export const Typing: Story = {
  globals: desktop,
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const input = c.getByLabelText('Post date');
    await userEvent.type(input, '30/6/26');
    const line = c.getByTestId('picker-line');
    await expect(line).toHaveTextContent('Becomes Tue, 30 Jun 2026 · Enter to use');
    await expect(line).toHaveAttribute('aria-live', 'polite');
    await expect(input.getAttribute('aria-describedby')).toContain(line.id);
    await userEvent.keyboard('{Enter}');
    await expect(args.onValueChange).toHaveBeenLastCalledWith(expect.objectContaining({ iso: '2026-06-30' }));
    await expect(input).toHaveValue('Tue, 30 Jun 2026');
    await userEvent.clear(input);
    await userEvent.type(input, '18/12');
    await expect(line).toHaveTextContent('(this year)');
  },
};

// TypingError: 31 June does not exist; the field says why and is invalid.
export const TypingError: Story = {
  globals: desktop,
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const input = c.getByLabelText('Post date');
    await userEvent.type(input, '31/6/26{Enter}');
    await expect(c.getByTestId('picker-line')).toHaveTextContent('June only has 30 days');
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(args.onValueChange).not.toHaveBeenCalled();
  },
};

// Blocked: days before min and the days the app blocks are faded and refuse a click or typing.
export const BlockedDays: Story = {
  globals: desktop,
  args: {
    defaultValue: dec18,
    min: parseDate('2026-12-10'),
    isDateUnavailable: (d) => d.day === 24,
  },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole('button', { name: 'Open calendar' }));
    const popup = await screen.findByTestId('date-picker-popup');
    const past = day(popup, '2026-12-08');
    const blocked = day(popup, '2026-12-24');
    await expect(past).toHaveAttribute('aria-disabled', 'true');
    await expect(blocked).toHaveAttribute('data-unavailable');
    await userEvent.click(blocked);
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await userEvent.keyboard('{Escape}');
    const input = c.getByLabelText('Post date');
    await userEvent.clear(input);
    await userEvent.type(input, '24/12/26');
    await expect(c.getByTestId('picker-line')).toHaveTextContent('24 Dec 2026 cannot be chosen');
    await userEvent.clear(input);
    await userEvent.type(input, '1/12/26');
    await expect(c.getByTestId('picker-line')).toHaveTextContent('Choose 10 Dec 2026 or later');
  },
};

// Phone: a bottom sheet with 44 px days; a tap only marks the day, Choose uses it.
export const Phone: Story = {
  globals: phone,
  args: { defaultValue: dec18, label: 'Post date' },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole('button', { name: 'Open calendar' }));
    const sheet = await screen.findByTestId('date-picker-sheet');
    await waitFor(() => expect(within(sheet).getByRole('heading', { name: 'Post date' })).toBeVisible());
    const dec21 = day(sheet, '2026-12-21');
    // The sheet may still be sliding in (a scale a hair under 1): wait for its full size.
    await waitFor(() => expect(dec21.getBoundingClientRect().height).toBeGreaterThanOrEqual(43.9));
    await userEvent.click(dec21);
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await userEvent.click(within(sheet).getByRole('button', { name: 'Choose' }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith(expect.objectContaining({ iso: '2026-12-21' }));
    await waitFor(() => expect(screen.queryByTestId('date-picker-sheet')).toBeNull());
  },
};

// Indonesian: the same picker in Bahasa Indonesia.
export const Indonesian: Story = {
  globals: { ...desktop, lang: 'id' },
  args: { defaultValue: dec18, defaultOpen: true },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByLabelText('Tanggal posting')).toHaveValue('Jum, 18 Des 2026');
    const popup = await screen.findByTestId('date-picker-popup');
    await waitFor(() => expect(within(popup).getByRole('grid', { name: 'Desember 2026' })).toBeVisible());
    await expect(within(popup).getByRole('button', { name: 'Hari ini' })).toBeVisible();
  },
};
