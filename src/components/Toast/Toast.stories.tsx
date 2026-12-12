import { Button, HStack } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { notify, type NotifyType, toast, useT } from '@wargasipil/san-ui-kit';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import type { StoryKey } from '../../../fixtures/storyMessages';

// The toaster itself is mounted by SanProvider (the preview wraps every
// story in it); these stories press buttons that call notify().

function Buttons() {
  const { t } = useT<StoryKey>();
  const types: NotifyType[] = ['success', 'error', 'warning', 'info', 'loading'];
  return (
    <HStack gap="2" wrap="wrap">
      {types.map((type) => {
        const name = t(`story.toast.${type}`);
        return (
          <Button
            key={type}
            size="sm"
            variant="outline"
            onClick={() => notify(t('story.toast.title', { type: name }), type, t('story.toast.details'))}
          >
            {name}
          </Button>
        );
      })}
      <Button size="sm" variant="ghost" onClick={() => toast.dismiss()}>
        {t('story.toast.dismissAll')}
      </Button>
    </HStack>
  );
}

const meta = {
  title: 'Components/Toast',
  component: Buttons,
} satisfies Meta<typeof Buttons>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Types: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole('button', { name: 'success' }));
    const title = await within(document.body).findByText('A success toast');
    await waitFor(() => expect(title).toBeVisible());
    await userEvent.click(c.getByRole('button', { name: 'Dismiss all' }));
  },
};

export const ErrorToast: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'error' }));
    const title = await within(document.body).findByText('A error toast');
    await waitFor(() => expect(title).toBeVisible());
    await expect(within(document.body).getAllByRole('button', { name: 'Close' }).length).toBeGreaterThan(0);
    toast.dismiss();
  },
};

// LoadError: a failed load's toast stays until "Try again" or close, with the
// error's message, its code and the time.
function FailLoad() {
  const { t } = useT<StoryKey>();
  return (
    <Button
      size="sm"
      variant="outline"
      onClick={() =>
        notify.loadError({
          title: t('story.toast.loadRunsFailed'),
          error: Object.assign(new Error(t('story.toast.connectionLost')), { code: 'NETWORK_ERROR' }),
          onRetry: () => notify(t('story.toast.loadingAgain'), 'info'),
        })
      }
    >
      {t('story.toast.failLoad')}
    </Button>
  );
}

export const LoadError: Story = {
  render: () => <FailLoad />,
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Fail a load' }));
    const title = await within(document.body).findByText('Could not load runs');
    await waitFor(() => expect(title).toBeVisible());
    await expect(within(document.body).getByText('Connection lost')).toBeVisible();
    await expect(within(document.body).getByTestId('toast-code')).toHaveTextContent(/^NETWORK_ERROR · \d\d:\d\d$/);
    await userEvent.click(within(document.body).getByRole('button', { name: 'Try again' }));
    await waitFor(() => expect(within(document.body).queryByText('Could not load runs')).toBeNull());
    toast.dismiss();
  },
};
