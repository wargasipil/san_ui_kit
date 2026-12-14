import { Field, Stack, Text } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { formatMoney, MoneyInput, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import type { StoryKey } from '../../../fixtures/storyMessages';

// MoneyInput in a Chakra Field, with the value it gives shown under it.
function AmountField(props: Parameters<typeof MoneyInput>[0]) {
  const { t, lang } = useT<StoryKey>();
  const [value, setValue] = useState<number | null>(props.defaultValue ?? null);
  return (
    <Stack maxW="sm" gap="2">
      <Field.Root>
        <Field.Label>{t('story.money.amount')}</Field.Label>
        <MoneyInput
          {...props}
          defaultValue={undefined}
          value={value}
          onValueChange={(d) => {
            setValue(d.value);
            props.onValueChange?.(d);
          }}
        />
      </Field.Root>
      <Text textStyle="sm" color="ink.muted" data-testid="money-value">
        {t('story.money.value', { value: value === null ? '-' : formatMoney(value, lang) })}
      </Text>
    </Stack>
  );
}

const meta = {
  title: 'Components/MoneyInput',
  component: AmountField,
  args: { onValueChange: fn() },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
} satisfies Meta<typeof AmountField>;

export default meta;
type Story = StoryObj<typeof meta>;

const field = (root: HTMLElement) => within(root).getByRole('textbox', { name: 'Amount' }) as HTMLInputElement;

// Typing groups the digits as you go; the value is a number.
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const input = field(canvasElement);
    await userEvent.type(input, '12000000');
    await expect(input).toHaveValue('12,000,000');
    await expect(args.onValueChange).toHaveBeenLastCalledWith({ value: 12000000 });
    await expect(within(canvasElement).getByTestId('money-value')).toHaveTextContent('Value: Rp 12,000,000');
    await expect(input.selectionStart).toBe(input.value.length);
  },
};

// Typing in the middle keeps the caret after the digit just typed.
export const TypingInTheMiddle: Story = {
  args: { defaultValue: 1000 },
  play: async ({ canvasElement }) => {
    const input = field(canvasElement);
    await expect(input).toHaveValue('1,000');
    input.focus();
    input.setSelectionRange(1, 1);
    await userEvent.keyboard('9');
    await expect(input).toHaveValue('19,000');
    await expect(input.selectionStart).toBe(2);
    await userEvent.keyboard('9');
    await expect(input).toHaveValue('199,000');
    await expect(input.selectionStart).toBe(3);
  },
};

// Backspace right after a separator removes the digit before it.
export const BackspaceOverSeparator: Story = {
  args: { defaultValue: 12000 },
  play: async ({ canvasElement }) => {
    const input = field(canvasElement);
    input.focus();
    input.setSelectionRange(3, 3);
    await userEvent.keyboard('{Backspace}');
    await expect(input).toHaveValue('1,000');
    await expect(input.selectionStart).toBe(1);
  },
};

// Letters are dropped; clearing the field gives null.
export const OnlyDigits: Story = {
  play: async ({ canvasElement, args }) => {
    const input = field(canvasElement);
    await userEvent.type(input, '5a0b0');
    await expect(input).toHaveValue('500');
    await userEvent.clear(input);
    await expect(input).toHaveValue('');
    await expect(args.onValueChange).toHaveBeenLastCalledWith({ value: null });
  },
};

// In Indonesian the separator is a dot.
export const Indonesian: Story = {
  globals: { lang: 'id' },
  args: { defaultValue: 148305000 },
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Jumlah' });
    await expect(input).toHaveValue('148.305.000');
    await expect(within(canvasElement).getByText('Rp')).toBeVisible();
  },
};

// allowNegative reads a "-" at the start.
export const Negative: Story = {
  args: { allowNegative: true },
  play: async ({ canvasElement, args }) => {
    const input = field(canvasElement);
    await userEvent.type(input, '-15000');
    await expect(input).toHaveValue('-15,000');
    await expect(args.onValueChange).toHaveBeenLastCalledWith({ value: -15000 });
  },
};

// name adds a hidden input with the plain number, for a form submit.
export const InAForm: Story = {
  args: { name: 'amount', defaultValue: 2450000 },
  play: async ({ canvasElement }) => {
    const hidden = canvasElement.querySelector('input[type=hidden][name=amount]') as HTMLInputElement;
    await expect(hidden.value).toBe('2450000');
    await userEvent.type(field(canvasElement), '0');
    await waitFor(() => expect(hidden.value).toBe('24500000'));
  },
};

function MoneySizes() {
  const { t } = useT<StoryKey>();
  return (
    <Stack maxW="sm" gap="3">
      <MoneyInput size="sm" defaultValue={15000} aria-label={t('story.money.small')} />
      <MoneyInput size="md" defaultValue={2340000} aria-label={t('story.money.medium')} />
      <MoneyInput size="lg" defaultValue={12000000} aria-label={t('story.money.large')} />
      <MoneyInput currency={null} defaultValue={860000} aria-label={t('story.money.noCurrency')} />
    </Stack>
  );
}

export const Sizes: Story = {
  render: () => <MoneySizes />,
};
