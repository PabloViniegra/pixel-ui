import type { Meta, StoryObj } from '@storybook/react-vite';
import pkg from '../package.json' with { type: 'json' };
import { StatusIndicator } from './StatusIndicator.js';
import './status-indicator.css';

const meta = {
  title: 'Feedback/StatusIndicator',
  component: StatusIndicator,
  tags: ['autodocs'],
  parameters: { pixelui: { name: pkg.name, version: pkg.version } },
  args: { tone: 'success', children: 'Operational' },
  argTypes: {
    tone: {
      control: 'inline-radio',
      options: ['neutral', 'accent', 'success', 'warning', 'danger'],
    },
  },
} satisfies Meta<typeof StatusIndicator>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Tones: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 8 }}>
      <StatusIndicator tone="neutral">Paused</StatusIndicator>
      <StatusIndicator tone="accent">Queued</StatusIndicator>
      <StatusIndicator tone="success">Operational</StatusIndicator>
      <StatusIndicator tone="warning">Degraded performance</StatusIndicator>
      <StatusIndicator tone="danger">Major outage</StatusIndicator>
    </div>
  ),
};

export const Pulse: Story = {
  args: { tone: 'accent', pulse: true, children: 'Deploying' },
};

export const IconOnly: Story = {
  args: { tone: 'danger', children: undefined, 'aria-label': 'Offline' },
};
