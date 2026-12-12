import { Field, Stack } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { TermsCheckbox } from '@wargasipil/san-ui-kit';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Tx } from '../../../fixtures/storyText';

// TermsCheckbox: "I agree to the Terms and Privacy" with both words as links.

const meta = {
  title: 'Components/TermsCheckbox',
  component: TermsCheckbox,
  args: { termsHref: '#terms', privacyHref: '#privacy', onCheckedChange: fn() },
  decorators: [(Story) => <Stack maxW="sm">{Story()}</Stack>],
} satisfies Meta<typeof TermsCheckbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await expect(c.getByRole('link', { name: 'Terms' })).toHaveAttribute('href', '#terms');
    await expect(c.getByRole('link', { name: 'Privacy' })).toHaveAttribute('target', '_blank');
    await userEvent.click(c.getByRole('checkbox'));
    await expect(args.onCheckedChange).toHaveBeenLastCalledWith({ checked: true });
  },
};

export const TermsOnly: Story = {
  args: { privacyHref: undefined },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('link', { name: 'Privacy' })).toBeNull();
  },
};

export const Invalid: Story = {
  decorators: [
    (Story) => (
      <Field.Root invalid>
        {Story()}
        <Field.ErrorText>
          <Tx k="terms.required" />
        </Field.ErrorText>
      </Field.Root>
    ),
  ],
};
