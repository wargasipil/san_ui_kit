import { Checkbox, Field, Flex, Input, InputGroup, Link } from '@chakra-ui/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  AuthLayout,
  BusyButton,
  CodeInput,
  icons,
  PasswordInput,
  SanForm,
  SanIcon,
  StepBar,
  useT,
} from '@wargasipil/san-ui-kit';
import { expect, within } from 'storybook/test';
import type { StoryKey } from '../../../fixtures/storyMessages';

// AuthLayout: the frame of the sign-in pages. A centred card on desktop and
// tablet, the same content full width on phones; the language and theme
// switches at the top right, the back arrow at the top left; no app shell.

function Logo() {
  return (
    <Flex boxSize="11" rounded="xl" bg="gray.900" color="white" align="center" justify="center" _dark={{ bg: 'gray.700' }}>
      <icons.workflow size={22} />
    </Flex>
  );
}

function SignIn() {
  const { t } = useT<StoryKey>();
  return (
    <AuthLayout
      logo={<Logo />}
      title={t('auth.signIn')}
      subtitle={t('story.auth.welcome')}
      footer={
        <>
          {t('auth.noAccount')} <Link href="#register">{t('auth.register')}</Link>
        </>
      }
    >
      <SanForm onSubmit={() => new Promise((r) => setTimeout(r, 800))} noValidate>
        <Field.Root>
          <Field.Label>{t('auth.email')}</Field.Label>
          <InputGroup startElement={<SanIcon name="email" color="ink.muted" />}>
            <Input
              name="email"
              type="email"
              size="lg"
              autoComplete="username"
              placeholder={t('auth.emailPlaceholder')}
            />
          </InputGroup>
        </Field.Root>
        <Field.Root>
          <Field.Label>{t('auth.password')}</Field.Label>
          <PasswordInput name="password" autoComplete="current-password" />
        </Field.Root>
        <Flex justify="space-between" align="center">
          <Checkbox.Root colorPalette="brand" name="remember">
            <Checkbox.HiddenInput />
            <Checkbox.Control />
            <Checkbox.Label>{t('auth.remember')}</Checkbox.Label>
          </Checkbox.Root>
          <Link href="#forgot" color="brand.fg" fontWeight="semibold" textStyle="sm">
            {t('auth.forgot')}
          </Link>
        </Flex>
        <BusyButton type="submit" colorPalette="brand" size="lg" busyLabel={t('auth.checking')}>
          <icons.signIn /> {t('auth.signIn')}
        </BusyButton>
      </SanForm>
    </AuthLayout>
  );
}

function CodeStep() {
  const { t } = useT<StoryKey>();
  return (
    <AuthLayout
      onBack={() => {}}
      progress={<StepBar count={3} value={2} />}
      icon={<icons.email />}
      title={t('auth.checkEmail')}
      subtitle={t('auth.codeSent', { email: 's•••@getresolved.id', minutes: 10 })}
      footer={<Link href="#change">{t('auth.changeEmail')}</Link>}
    >
      <CodeInput />
    </AuthLayout>
  );
}

const meta = {
  title: 'Layouts/AuthLayout',
  component: SignIn,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof SignIn>;

export default meta;
type Story = StoryObj<typeof meta>;
const phone = { viewport: { value: 'phone', isRotated: false } };
const desktop = { viewport: { value: 'desktop', isRotated: false } };
const card = (el: HTMLElement) => el.querySelector('main > div') as HTMLElement;

// Desktop: a card of at most 400 px in the middle of the page; the switches
// sit at the top right of the page, not in the card.
export const Desktop: Story = {
  globals: desktop,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole('heading', { level: 1, name: 'Sign in' })).toBeVisible();
    const box = card(canvasElement).getBoundingClientRect();
    await expect(box.width).toBeLessThanOrEqual(400);
    await expect(Math.abs(box.left + box.width / 2 - window.innerWidth / 2)).toBeLessThan(2);
    await expect(getComputedStyle(card(canvasElement)).borderTopWidth).toBe('1px');
    await expect(c.getByTestId('language-switch')).toBeVisible();
    await expect(c.queryByRole('navigation')).toBeNull();
  },
};

// Phone: no card frame; the content fills the width and the footer sits at
// the bottom of the screen.
export const Phone: Story = {
  globals: phone,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(getComputedStyle(card(canvasElement)).borderTopWidth).toBe('0px');
    const footer = c.getByText('No account yet?');
    await expect(footer.getBoundingClientRect().bottom).toBeGreaterThan(window.innerHeight - 80);
    for (const b of c.getAllByRole('button')) {
      await expect(b.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
    }
  },
};

// StepWithIcon: a step of a flow: back arrow, step bar, centred heading.
export const StepWithIcon: Story = {
  globals: phone,
  render: () => <CodeStep />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole('button', { name: 'Back' })).toBeVisible();
    await expect(c.getByRole('progressbar', { name: 'Step 2 of 3' })).toBeVisible();
  },
};

export const StepDesktop: Story = { globals: desktop, render: () => <CodeStep /> };
