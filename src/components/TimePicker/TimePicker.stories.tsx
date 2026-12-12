import { Field, Stack } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { TimePicker } from '@wargasipil/san-ui-kit';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import { Tx, useStoryArgs } from '../../../fixtures/storyText';

// TimePicker: an hour column and a minute column, 24-hour, minutes every 5 by
// default. Desktop: a popup under the field; phones: a bottom sheet with Choose.

const meta = {
  title: 'Components/TimePicker',
  component: TimePicker,
  args: { onValueChange: fn() },
  // The English texts of the args show in the story's language.
  render: function Render(args) {
    return <TimePicker {...useStoryArgs(args)} />;
  },
  decorators: [
    (Story) => (
      <Stack maxW="xs" minH="26rem">
        <Field.Root>
          <Field.Label>
            <Tx k="story.picker.postTime" />
          </Field.Label>
          {Story()}
        </Field.Root>
      </Stack>
    ),
  ],
} satisfies Meta<typeof TimePicker>;

export default meta;
type Story = StoryObj<typeof meta>;
const phone = { viewport: { value: 'phone', isRotated: false } };
const desktop = { viewport: { value: 'desktop', isRotated: false } };
const options = (root: HTMLElement, column: string) =>
  [...within(root).getByTestId(column).querySelectorAll('[role=option]')].map((o) => o.textContent);

// Desktop: the columns open with 20:00 chosen and in view; an hour sets it, a minute sets it and closes.
export const Desktop: Story = {
  globals: desktop,
  args: { defaultValue: '20:00' },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole('button', { name: 'Open time list' }));
    const popup = await screen.findByTestId('time-picker-popup');
    await waitFor(() => expect(within(popup).getByRole('listbox', { name: 'Hour' })).toBeVisible());
    await expect(options(popup, 'hour-column')).toHaveLength(24);
    await expect(options(popup, 'minute-column')).toEqual(
      ['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55'],
    );
    const hour20 = within(popup).getByRole('option', { name: 'Hour 20' });
    await expect(hour20).toHaveAttribute('aria-selected', 'true');
    const list = hour20.parentElement as HTMLElement;
    const box = list.getBoundingClientRect();
    const r = hour20.getBoundingClientRect();
    await expect(r.top >= box.top && r.bottom <= box.bottom).toBe(true);
    await userEvent.click(within(popup).getByRole('option', { name: 'Hour 09' }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith({ value: '09:00' });
    await userEvent.click(within(popup).getByRole('option', { name: 'Minute 45' }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith({ value: '09:45' });
    await waitFor(() => expect(screen.queryByTestId('time-picker-popup')).toBeNull());
    await expect(c.getByLabelText('Post time')).toHaveValue('09:45');
  },
};

// Keyboard: the arrows move in a column, Right goes to the minutes, Enter picks.
export const Keyboard: Story = {
  globals: desktop,
  args: { defaultValue: '20:00' },
  play: async ({ canvasElement, args }) => {
    within(canvasElement).getByLabelText('Post time').focus();
    await userEvent.keyboard('{ArrowDown}');
    await waitFor(() => expect(document.activeElement).toHaveAccessibleName('Hour 20'));
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    await expect(document.activeElement).toHaveAccessibleName('Hour 22');
    await userEvent.keyboard('{Enter}');
    await expect(args.onValueChange).toHaveBeenLastCalledWith({ value: '22:00' });
    await userEvent.keyboard('{ArrowRight}');
    await expect(document.activeElement).toHaveAccessibleName('Minute 00');
    await userEvent.keyboard('{ArrowDown}{End}{ArrowUp}');
    await expect(document.activeElement).toHaveAccessibleName('Minute 50');
    await userEvent.keyboard('{Enter}');
    await expect(args.onValueChange).toHaveBeenLastCalledWith({ value: '22:50' });
  },
};

// Steps and limits: 15-minute steps between 08:30 and 17:00.
export const StepAndLimits: Story = {
  globals: desktop,
  args: { step: 15, min: '08:30', max: '17:00', defaultOpen: true },
  play: async () => {
    const popup = await screen.findByTestId('time-picker-popup');
    await expect(options(popup, 'hour-column')).toEqual(
      ['08', '09', '10', '11', '12', '13', '14', '15', '16', '17'],
    );
    await expect(options(popup, 'minute-column')).toEqual(['30', '45']);
  },
};

// Typing: "2010" becomes 20:10; "2510" says there is no hour 25.
export const Typing: Story = {
  globals: desktop,
  args: { min: '08:00' },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const input = c.getByLabelText('Post time');
    await userEvent.type(input, '2010');
    await expect(c.getByTestId('picker-line')).toHaveTextContent('Becomes 20:10 · Enter to use');
    await userEvent.keyboard('{Enter}');
    await expect(args.onValueChange).toHaveBeenLastCalledWith({ value: '20:10' });
    await userEvent.clear(input);
    await userEvent.type(input, '25.10');
    await expect(c.getByTestId('picker-line')).toHaveTextContent('There is no hour 25');
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await userEvent.clear(input);
    await userEvent.type(input, '7:30');
    await expect(c.getByTestId('picker-line')).toHaveTextContent('Choose 08:00 or later');
  },
};

// Phone: a sheet with 44 px rows; picks wait for Choose.
export const Phone: Story = {
  globals: phone,
  args: { defaultValue: '20:00', label: 'Post time' },
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Open time list' }));
    const sheet = await screen.findByTestId('time-picker-sheet');
    const h18 = within(sheet).getByRole('option', { name: 'Hour 18' });
    await expect(h18.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
    await userEvent.click(h18);
    await userEvent.click(within(sheet).getByRole('option', { name: 'Minute 30' }));
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await userEvent.click(within(sheet).getByRole('button', { name: 'Choose' }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith({ value: '18:30' });
  },
};

// Indonesian: Jam and Menit.
export const Indonesian: Story = {
  globals: { ...desktop, lang: 'id' },
  args: { defaultValue: '20:00', defaultOpen: true },
  play: async () => {
    const popup = await screen.findByTestId('time-picker-popup');
    await waitFor(() => expect(within(popup).getByRole('listbox', { name: 'Menit' })).toBeVisible());
    await expect(within(popup).getByRole('option', { name: 'Jam 20' })).toHaveAttribute('aria-selected', 'true');
  },
};
