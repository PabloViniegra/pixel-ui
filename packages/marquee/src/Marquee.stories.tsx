import type { Meta, StoryObj } from '@storybook/react-vite';
import pkg from '../package.json' with { type: 'json' };
import { Marquee } from './Marquee.js';
import './marquee.css';

const logos = ['Acme', 'Globex', 'Initech', 'Umbrella', 'Hooli', 'Vandelay', 'Stark', 'Wonka'];

const item = {
  padding: 'var(--pxl-space-2) var(--pxl-space-4)',
  border: '1px solid var(--pxl-border)',
  borderRadius: 'var(--pxl-radius-full)',
  fontSize: 'var(--pxl-text-sm)',
  whiteSpace: 'nowrap',
} as const;

const meta = {
  title: 'Data display/Marquee',
  component: Marquee,
  tags: ['autodocs'],
  parameters: { pixelui: { name: pkg.name, version: pkg.version } },
  args: { duration: 20, gap: 6, direction: 'left' },
  argTypes: {
    direction: { control: 'inline-radio', options: ['left', 'right'] },
    gap: { control: 'inline-radio', options: [0, 1, 2, 3, 4, 6, 8] },
    duration: { control: { type: 'range', min: 4, max: 60, step: 1 } },
  },
  render: (args) => (
    <Marquee {...args}>
      {logos.map((name) => (
        <span key={name} style={item}>
          {name}
        </span>
      ))}
    </Marquee>
  ),
} satisfies Meta<typeof Marquee>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Reverse: Story = { args: { direction: 'right' } };

export const Headline: Story = {
  args: { duration: 30, gap: 8, fade: false },
  render: (args) => (
    <Marquee {...args}>
      <span style={{ fontFamily: 'var(--pxl-font-pixel)', fontSize: 'var(--pxl-text-2xl)' }}>
        Now shipping: PixelUI components for React 19
      </span>
    </Marquee>
  ),
};
