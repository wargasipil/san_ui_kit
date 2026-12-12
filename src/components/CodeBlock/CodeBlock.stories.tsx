import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { CodeBlock } from '@wargasipil/san-ui-kit';
import { sampleCode } from '../../../fixtures/runs';
import { useStoryArgs } from '../../../fixtures/storyText';

const meta = {
  title: 'Components/CodeBlock',
  component: CodeBlock,
  args: { code: sampleCode, language: 'tsx' },
  // The English texts of the args show in the story's language.
  render: function Render(args) {
    return <CodeBlock {...useStoryArgs(args)} />;
  },
} satisfies Meta<typeof CodeBlock>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole('button', { name: 'Copy' })).toBeVisible();
    await expect(canvasElement.querySelector('pre')).toHaveTextContent('SanProvider');
  },
};

export const WithTitle: Story = {
  args: { title: 'src/App.tsx' },
};

export const Shell: Story = {
  args: { code: 'npm install\nnpm run build-storybook\nnpm run test:storybook', language: 'sh' },
};

export const LongScrolls: Story = {
  args: {
    code: Array.from({ length: 60 }, (_, i) => `${String(i + 1).padStart(2, '0')}: ${'x'.repeat((i * 7) % 90)}`).join('\n'),
    language: 'txt',
    maxH: '16rem',
  },
};

export const Wrapped: Story = {
  args: {
    code: `curl -X POST http://127.0.0.1:8080/api.v1.Service/Method -H 'Content-Type: application/json' -d '{"id": "1234567890", "name": "a long payload that wraps"}'`,
    language: 'sh',
    wrap: true,
  },
};

export const Translated: Story = {
  args: { translations: { copy: 'Copy command' } },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button', { name: 'Copy command' })).toBeVisible();
  },
};
