import type { Meta, StoryObj } from '@storybook/react-vite';
import pkg from '../package.json' with { type: 'json' };
import { CodeBlock } from './CodeBlock.js';
import './code-block.css';

const sample = `import { Button } from '@pablo-v/button';

export function Save({ pending }: { pending: boolean }) {
  return (
    <Button type="submit" loading={pending}>
      Save changes
    </Button>
  );
}
`;

const meta = {
  title: 'Data display/CodeBlock',
  component: CodeBlock,
  tags: ['autodocs'],
  parameters: { pixelui: { name: pkg.name, version: pkg.version } },
  args: { code: sample, title: 'Save.tsx', language: 'tsx' },
} satisfies Meta<typeof CodeBlock>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const LineNumbersAndHighlight: Story = {
  args: { lineNumbers: true, highlightLines: [5] },
};

export const Excerpt: Story = {
  args: {
    code: `  return (\n    <Button type="submit" loading={pending}>`,
    lineNumbers: true,
    startLine: 4,
    highlightLines: [5],
  },
};

export const LongLines: Story = {
  args: {
    code: `curl -X POST https://api.example.com/v1/deployments -H "Authorization: Bearer $TOKEN" -d '{"project":"pixel-ui","branch":"main"}'`,
    title: undefined,
    language: 'bash',
  },
  render: (args) => (
    <div style={{ maxWidth: 360, display: 'grid', gap: 16 }}>
      <CodeBlock {...args} />
      <CodeBlock {...args} wrap />
    </div>
  ),
};

export const Bare: Story = {
  args: {
    code: 'pnpm add @pablo-v/code-block',
    title: undefined,
    language: undefined,
    copyable: false,
  },
};
