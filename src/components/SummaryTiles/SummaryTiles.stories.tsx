import type { Meta, StoryObj } from '@storybook/react-vite';
import { SummaryTiles, useT } from '@wargasipil/san-ui-kit';
import { expect, within } from 'storybook/test';
import { sold } from '../../../fixtures/DetailDemo';
import type { StoryKey } from '../../../fixtures/storyMessages';

// The four tiles of a product's summary tab.
function Demo({ loading = false }: { loading?: boolean }) {
  const { t } = useT<StoryKey>();
  return (
    <SummaryTiles.Root>
      <SummaryTiles.Tile
        label={t('story.detail.stockReady')}
        value="1.240"
        context={t('story.detail.lasts')}
        loading={loading}
      />
      <SummaryTiles.Tile
        label={t('story.detail.expiry')}
        value="10 Jan 2027"
        context={t('story.detail.expiryContext')}
        tone="danger"
        loading={loading}
      />
      <SummaryTiles.Tile
        label={t('story.detail.price')}
        value="Rp 1.200"
        context={t('story.detail.priceContext')}
        tone="warning"
        loading={loading}
      />
      <SummaryTiles.Tile
        label={t('story.detail.sold')}
        value="912"
        context={t('story.detail.soldContext')}
        tone="good"
        chart={<SummaryTiles.Sparkline values={sold} label={t('story.detail.soldChart')} />}
        loading={loading}
      />
    </SummaryTiles.Root>
  );
}

const meta = {
  title: 'Components/SummaryTiles',
  component: Demo,
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Desktop: Story = {
  globals: { viewport: { value: 'desktop', isRotated: false } },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const tiles = c.getAllByTestId('summary-tile');
    await expect(tiles).toHaveLength(4);
    await expect(tiles[1]).toHaveAttribute('data-tone', 'danger');
    // One row from md on.
    await expect(tiles[3].getBoundingClientRect().top).toBe(tiles[0].getBoundingClientRect().top);
    await expect(c.getByRole('img', { name: 'Tablets sold per day' })).toBeVisible();
  },
};

// Two tiles a row on phones.
export const Phone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  play: async ({ canvasElement }) => {
    const tiles = within(canvasElement).getAllByTestId('summary-tile');
    await expect(tiles[1].getBoundingClientRect().top).toBe(tiles[0].getBoundingClientRect().top);
    await expect(tiles[2].getBoundingClientRect().top).toBeGreaterThan(tiles[0].getBoundingClientRect().top);
  },
};

export const Loading: Story = {
  args: { loading: true },
};
