import type { Meta, StoryObj } from '@storybook/react-vite';
import { useT, WarningBar, type WarningBarProps } from '@wargasipil/san-ui-kit';
import { expect, fn, userEvent, within } from 'storybook/test';
import { detailWarnings } from '../../../fixtures/DetailDemo';
import type { StoryKey } from '../../../fixtures/storyMessages';

type DemoProps = Pick<WarningBarProps, 'onOpen' | 'defaultOpen' | 'folded'> & { only?: 'soon' | 'urgent' };

// The bar with the product's two expiry warnings and a failed backup.
function Demo({ only, ...props }: DemoProps) {
  const { t } = useT<StoryKey>();
  const items = [
    ...detailWarnings(t),
    {
      id: 'backup',
      severity: 'urgent' as const,
      text: t('story.warning.failed'),
      linkLabel: t('story.detail.seeBatches'),
    },
  ].filter((w) => only === undefined || w.severity === only);
  return <WarningBar items={items} {...props} />;
}

const meta = {
  title: 'Components/WarningBar',
  component: Demo,
  args: { onOpen: fn() },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

// Folded: red (an urgent warning), the first urgent one, "+2 more".
export const Folded: Story = {
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await expect(c.getByRole('region', { name: 'Warnings' })).toHaveAttribute('data-severity', 'urgent');
    await expect(c.getAllByRole('listitem')).toHaveLength(1);
    await expect(c.getByTestId('warning-urgent')).toHaveTextContent('Urgent: 40 tablets');
    await expect(c.getByTestId('warning-toggle')).toHaveTextContent('+2 more');
    await userEvent.click(c.getByTestId('warning-link-urgent'));
    await expect(args.onOpen).toHaveBeenCalledWith(expect.objectContaining({ id: 'urgent', tab: 'batches' }));
  },
};

// Open: every warning, the urgent ones first, then "Show less".
export const Open: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByTestId('warning-toggle'));
    const ids = c.getAllByRole('listitem').map((li) => li.dataset.testid);
    await expect(ids).toEqual(['warning-urgent', 'warning-backup', 'warning-soon']);
    await expect(c.getByTestId('warning-toggle')).toHaveTextContent('Show less');
    await userEvent.click(c.getByTestId('warning-toggle'));
    await expect(c.getAllByRole('listitem')).toHaveLength(1);
  },
};

// Only soon warnings: amber, no toggle for one warning.
export const SoonOnly: Story = {
  args: { only: 'soon' },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByTestId('warning-bar')).toHaveAttribute('data-severity', 'soon');
    await expect(c.queryByTestId('warning-toggle')).toBeNull();
  },
};

export const Phone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  args: { defaultOpen: true },
};

// Phones: the bar stays low. The link sits under the text with "+2 more" on
// the same line, and the touch targets still reach 44 px.
export const PhoneCompact: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const link = c.getByTestId('warning-link-urgent').getBoundingClientRect();
    const toggle = c.getByTestId('warning-toggle').getBoundingClientRect();
    await expect(Math.round(toggle.top)).toBe(Math.round(link.top));
    await expect(toggle.left).toBeGreaterThan(link.right);
    const target = getComputedStyle(c.getByTestId('warning-toggle'), '::before');
    await expect(parseFloat(target.height)).toBeGreaterThanOrEqual(44);
    await expect(c.getByTestId('warning-bar').getBoundingClientRect().height).toBeLessThan(110);
  },
};
