import type { Meta, StoryObj } from '@storybook/react-vite';
import { FactList, type FactListProps, useT } from '@wargasipil/san-ui-kit';
import { expect, within } from 'storybook/test';
import type { StoryKey } from '../../../fixtures/storyMessages';

function Demo({ align }: Pick<FactListProps, 'align'>) {
  const { t } = useT<StoryKey>();
  return (
    <FactList
      maxW="md"
      align={align}
      title={t('story.detail.facts')}
      items={[
        { id: 'cost', label: t('story.detail.cost'), value: 'Rp 780' },
        { id: 'unit', label: t('story.detail.unit'), value: t('story.detail.tablet') },
        { id: 'id', label: 'SKU', value: 'PCT-500' },
      ]}
    />
  );
}

const meta = {
  title: 'Components/FactList',
  component: Demo,
  argTypes: { align: { control: 'inline-radio', options: ['end', 'start'] } },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getAllByRole('term')).toHaveLength(3);
    await expect(c.getAllByRole('definition')[0]).toHaveTextContent('Rp 780');
  },
};

export const AlignStart: Story = {
  args: { align: 'start' },
};
