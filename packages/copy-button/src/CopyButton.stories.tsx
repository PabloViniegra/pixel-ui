import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import pkg from '../package.json' with { type: 'json' };
import { CopyButton } from './CopyButton.js';
import '@pablo-v/button/style.css';
import '@pablo-v/pixel-icons/style.css';
import './copy-button.css';

const meta = {
  title: 'Actions/CopyButton',
  component: CopyButton,
  tags: ['autodocs'],
  parameters: { pixelui: { name: pkg.name, version: pkg.version } },
  args: { value: 'pnpm add @pablo-v/react', label: 'Copy install command', onCopy: fn() },
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'ghost', 'danger'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
} satisfies Meta<typeof CopyButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithLabel: Story = { args: { children: 'Copy link', value: 'https://acme.dev' } };

export const InlineWithCode: Story = {
  render: (args) => (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 'var(--pxl-space-3)',
        maxWidth: 360,
        padding: 'var(--pxl-space-1) var(--pxl-space-1) var(--pxl-space-1) var(--pxl-space-3)',
        border: '1px solid var(--pxl-border)',
        borderRadius: 'var(--pxl-radius-md)',
        fontFamily: 'var(--pxl-font-mono)',
        fontSize: 'var(--pxl-text-sm)',
        color: 'var(--pxl-fg)',
      }}
    >
      <code>{args.value}</code>
      <CopyButton {...args} variant="ghost" size="sm" />
    </div>
  ),
};
