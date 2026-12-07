import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties } from 'react';
import pkg from '../package.json' with { type: 'json' };
import { Container } from './Container.js';
import { Grid } from './Grid.js';
import { Stack } from './Stack.js';
import './layout.css';

const box: CSSProperties = {
  padding: 'var(--pxl-space-4)',
  border: '1px solid var(--pxl-border)',
  borderRadius: 'var(--pxl-radius-md)',
  background: 'var(--pxl-bg-subtle)',
  color: 'var(--pxl-fg)',
  fontFamily: 'var(--pxl-font-sans)',
  fontSize: 'var(--pxl-text-sm)',
};

const meta = {
  title: 'Layout/Layout primitives',
  component: Stack,
  tags: ['autodocs'],
  parameters: { pixelui: { name: pkg.name, version: pkg.version } },
  args: { direction: 'column', gap: 4 },
  argTypes: {
    gap: { control: 'inline-radio', options: [0, 1, 2, 3, 4, 6, 8] },
    direction: { control: 'inline-radio', options: ['column', 'row'] },
    align: { control: 'select', options: ['stretch', 'start', 'center', 'end', 'baseline'] },
    justify: { control: 'select', options: ['start', 'center', 'end', 'between'] },
  },
} satisfies Meta<typeof Stack>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Stack {...args}>
      <div style={box}>One</div>
      <div style={box}>Two</div>
      <div style={box}>Three</div>
    </Stack>
  ),
};

export const Row: Story = {
  ...Default,
  args: { direction: 'row', gap: 2, align: 'center', justify: 'between' },
};

export const FixedGrid: Story = {
  render: () => (
    <Grid columns={3} gap={3}>
      {['A', 'B', 'C', 'D', 'E', 'F'].map((label) => (
        <div key={label} style={box}>
          {label}
        </div>
      ))}
    </Grid>
  ),
};

export const ResponsiveGrid: Story = {
  render: () => (
    <Grid as="ul" minChildWidth="10rem" gap={4}>
      {['Deployments', 'Domains', 'Analytics', 'Logs', 'Storage', 'Settings'].map((label) => (
        <li key={label} style={box}>
          {label}
        </li>
      ))}
    </Grid>
  ),
};

export const CenteredContainer: Story = {
  render: () => (
    <Container size="sm">
      <div style={box}>
        Content capped at 640px and centred, with side padding on small screens.
      </div>
    </Container>
  ),
};
