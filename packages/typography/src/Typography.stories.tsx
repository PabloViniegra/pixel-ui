import type { Meta, StoryObj } from '@storybook/react-vite';
import pkg from '../package.json' with { type: 'json' };
import { Code } from './Code.js';
import { Heading } from './Heading.js';
import { Text } from './Text.js';
import './typography.css';

const meta = {
  title: 'Data display/Typography',
  component: Heading,
  tags: ['autodocs'],
  parameters: { pixelui: { name: pkg.name, version: pkg.version } },
  args: { level: 2, children: 'Ship faster with PixelUI' },
  argTypes: {
    level: { control: 'inline-radio', options: [1, 2, 3, 4, 5, 6] },
    size: { control: 'inline-radio', options: [undefined, 'sm', 'md', 'lg', 'xl', '2xl'] },
  },
} satisfies Meta<typeof Heading>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Pixel: Story = { args: { level: 1, pixel: true } };

export const Scale: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--pxl-space-3)' }}>
      <Heading level={1}>Heading 2xl</Heading>
      <Heading level={2}>Heading xl</Heading>
      <Heading level={3}>Heading lg</Heading>
      <Heading level={4}>Heading md</Heading>
      <Heading level={5}>Heading sm</Heading>
    </div>
  ),
};

export const Body: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--pxl-space-3)', maxWidth: 520 }}>
      <Text size="lg">Deploy previews build every push, so reviewers see the change running.</Text>
      <Text>
        Run <Code>pnpm add @pablo-v/react</Code> and import the stylesheet once at the root of your
        app.
      </Text>
      <Text size="sm" tone="muted">
        Last deployed 3 minutes ago from the main branch.
      </Text>
      <Text size="sm" tone="danger" weight="medium">
        The build failed on step 4 of 6.
      </Text>
      <Text truncate style={{ maxWidth: 240 }}>
        https://acme-web-git-feature-new-onboarding-flow.vercel.app
      </Text>
    </div>
  ),
};
