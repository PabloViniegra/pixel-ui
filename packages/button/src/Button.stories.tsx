import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import pkg from '../package.json' with { type: 'json' };
import { Button } from './Button.js';
import { ButtonGroup } from './ButtonGroup.js';
import './button.css';

const Arrow = () => (
  <svg viewBox="0 0 8 8" fill="currentColor" aria-hidden="true">
    <path d="M3 1h1v1h1v1h1v1h1v1H6v1H5v1H4v1H3V6h1V5H1V3h3V2H3z" />
  </svg>
);

const meta = {
  title: 'Actions/Button',
  component: Button,
  tags: ['autodocs'],
  parameters: { pixelui: { name: pkg.name, version: pkg.version } },
  args: { children: 'Deploy', onClick: fn() },
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'ghost', 'danger'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    iconStart: { control: false },
    iconEnd: { control: false },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};

export const Variants: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
      <Button {...args} variant="primary">
        Primary
      </Button>
      <Button {...args} variant="secondary">
        Secondary
      </Button>
      <Button {...args} variant="ghost">
        Ghost
      </Button>
      <Button {...args} variant="danger">
        Delete
      </Button>
    </div>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
      <Button {...args} size="sm">
        Small
      </Button>
      <Button {...args} size="md">
        Medium
      </Button>
      <Button {...args} size="lg">
        Large
      </Button>
    </div>
  ),
};

export const WithIcon: Story = {
  args: { iconEnd: <Arrow />, children: 'Continue' },
};

export const Loading: Story = {
  args: { loading: true, children: 'Building' },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const Group: Story = {
  render: (args) => (
    <div style={{ display: 'grid', justifyItems: 'start', gap: 'var(--pxl-space-4)' }}>
      <ButtonGroup aria-label="Text alignment">
        <Button {...args} variant="secondary">
          Left
        </Button>
        <Button {...args} variant="secondary">
          Center
        </Button>
        <Button {...args} variant="secondary">
          Right
        </Button>
      </ButtonGroup>
      <ButtonGroup aria-label="Deploy">
        <Button {...args}>Deploy</Button>
        <Button {...args}>Promote</Button>
      </ButtonGroup>
      <ButtonGroup aria-label="Form actions" attached={false}>
        <Button {...args} variant="ghost">
          Cancel
        </Button>
        <Button {...args}>Save</Button>
      </ButtonGroup>
    </div>
  ),
};

export const VerticalGroup: Story = {
  render: (args) => (
    <ButtonGroup aria-label="Zoom" orientation="vertical">
      <Button {...args} variant="secondary">
        Zoom in
      </Button>
      <Button {...args} variant="secondary">
        Zoom out
      </Button>
      <Button {...args} variant="secondary">
        Reset
      </Button>
    </ButtonGroup>
  ),
};
