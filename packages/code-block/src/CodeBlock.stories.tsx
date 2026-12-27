import type { Meta, StoryObj } from '@storybook/react-vite';
import pkg from '../package.json' with { type: 'json' };
import { CodeBlock } from './CodeBlock.js';
import '@pablo-v/button/style.css';
import '@pablo-v/copy-button/style.css';
import '@pablo-v/pixel-icons/style.css';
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

const listing = Array.from(
  { length: 60 },
  (_, i) => `export const token${i + 1} = 'var(--pxl-space-${(i % 8) + 1})';`,
).join('\n');

export const LongListing: Story = {
  args: { code: listing, title: 'tokens.ts', language: 'ts', lineNumbers: true },
  render: (args) => <CodeBlock {...args} style={{ maxHeight: 320 }} />,
};

const snippets = [
  { language: 'bash', title: undefined, code: 'pnpm add @pablo-v/react' },
  {
    language: 'json',
    title: 'tsconfig.json',
    code: '{\n  "compilerOptions": {\n    "jsx": "react-jsx"\n  }\n}',
  },
  {
    language: 'css',
    title: 'app.css',
    code: '@import "@pablo-v/react/styles.css";\n\n.page {\n  padding: var(--pxl-space-4);\n}',
  },
  {
    language: 'python',
    title: 'client.py',
    code: 'response = client.get("/v1/projects")\nprint(response.json())',
  },
];

export const Languages: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 16 }}>
      {snippets.map((snippet) => (
        <CodeBlock key={snippet.language} {...snippet} />
      ))}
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
