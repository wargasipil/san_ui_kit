import { Button, Stack } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { GoogleSignIn } from '@wargasipil/san-ui-kit';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { installGoogleStub, STUB_ID_TOKEN } from '../../../fixtures/googleStub';
import { Tx, useStoryArgs } from '../../../fixtures/storyText';

// GoogleSignIn: the "or" divider and Google's own button under the form's
// main button. The stories use a stand-in for Google's script (no call to
// Google); without a client ID nothing renders and no script loads; when the
// script fails, the button and its divider hide.

installGoogleStub();

const meta = {
  title: 'Patterns/GoogleSignIn',
  component: GoogleSignIn,
  args: { clientId: 'demo.apps.googleusercontent.com', onCredential: fn(), onUnavailable: fn() },
  // The English texts of the args show in the story's language.
  render: function Render(args) {
    return <GoogleSignIn {...useStoryArgs(args)} />;
  },
  decorators: [(Story) => <Stack maxW="sm">{Story()}</Stack>],
} satisfies Meta<typeof GoogleSignIn>;

export default meta;
type Story = StoryObj<typeof meta>;
const googleScripts = () => document.querySelectorAll('script[src*="accounts.google.com"]');

// SignIn: the stub's button hands the ID token to onCredential; the button is
// drawn in the kit's language and theme.
export const SignIn: Story = {
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    const button = await c.findByRole('button', { name: 'Continue with Google' });
    await expect(c.getByTestId('auth-or')).toHaveTextContent('or');
    await expect(['outline', 'filled_black']).toContain(button.dataset.theme);
    await userEvent.click(button);
    await expect(args.onCredential).toHaveBeenCalledWith(STUB_ID_TOKEN);
  },
};

// Busy: while onCredential runs, a spinner stands where the button was.
export const Busy: Story = {
  args: { onCredential: fn(() => new Promise<void>((r) => setTimeout(r, 1500))) },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(await c.findByRole('button', { name: 'Continue with Google' }));
    await waitFor(() => expect(c.getByRole('status')).toHaveTextContent('Signing in with Google'));
    await waitFor(() => expect(c.queryByRole('status')).toBeNull(), { timeout: 3000 });
  },
};

// Failed: a rejected onCredential shows the error above the button.
export const Failed: Story = {
  args: { onCredential: fn(() => Promise.reject(new Error('server said no'))) },
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(await c.findByRole('button', { name: 'Continue with Google' }));
    await waitFor(() => expect(c.getByRole('alert')).toHaveTextContent('Signing in with Google did not work'));
  },
};

export const AppError: Story = { args: { error: 'This Google account is blocked. Contact the admin.' } };

// NoClientId: Google is off: nothing renders and Google's script never loads.
export const NoClientId: Story = {
  args: { clientId: '' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByTestId('google-sign-in')).toBeNull();
    await expect(googleScripts()).toHaveLength(0);
  },
};

// Unavailable: the script cannot load (as in some in-app browsers): the
// button and its divider hide, and onUnavailable is told.
export const Unavailable: Story = {
  args: { scriptSrc: 'http://127.0.0.1:9/gsi-blocked.js' },
  play: async ({ canvasElement, args }) => {
    await waitFor(() => expect(args.onUnavailable).toHaveBeenCalled(), { timeout: 5000 });
    await expect(within(canvasElement).queryByTestId('google-sign-in')).toBeNull();
  },
};

// OtherMethods: the app's other ways in sit under Google's button and keep
// the divider when Google is unavailable.
export const OtherMethods: Story = {
  args: {
    scriptSrc: 'http://127.0.0.1:9/gsi-blocked.js',
    children: (
      <Button variant="outline" size="lg">
        <Tx k="story.google.whatsapp" />
      </Button>
    ),
  },
  play: async ({ canvasElement, args }) => {
    const c = within(canvasElement);
    await waitFor(() => expect(args.onUnavailable).toHaveBeenCalled(), { timeout: 5000 });
    await expect(c.getByTestId('auth-or')).toBeVisible();
    await expect(c.getByRole('button', { name: 'Sign in with a WhatsApp code' })).toBeVisible();
  },
};
