import type { Meta, StoryObj } from '@storybook/react-vite';
import pkg from '../package.json' with { type: 'json' };
import { PixelMatrix } from './PixelMatrix.js';
import './pixel-matrix.css';

const heart = `
  .##.##.
  #######
  #######
  .#####.
  ..###..
  ...#...
`;

const meta = {
  title: 'Signature/PixelMatrix',
  component: PixelMatrix,
  tags: ['autodocs'],
  parameters: { pixelui: { name: pkg.name, version: pkg.version } },
  args: { pattern: heart, label: 'Heart', cellSize: 8 },
  // react-docgen can't resolve the static/animated props union and reports these as unknown.
  argTypes: {
    cellSize: {
      control: { type: 'number', min: 1 },
      description: 'Side of one cell in px.',
      table: { type: { summary: 'number' }, defaultValue: { summary: '6' } },
    },
    gap: {
      control: { type: 'number', min: 0 },
      description: 'Space between cells in px.',
      table: { type: { summary: 'number' }, defaultValue: { summary: '2' } },
    },
    interval: {
      control: { type: 'number', min: 16 },
      description: 'Time each frame stays on screen, in ms. Only with `frames`.',
      table: { type: { summary: 'number' }, defaultValue: { summary: '120' } },
    },
    loop: {
      control: 'boolean',
      description: 'Starts over after the last frame; otherwise stops on it. Only with `frames`.',
      table: { type: { summary: 'boolean' }, defaultValue: { summary: 'true' } },
    },
    shape: {
      control: 'inline-radio',
      options: ['square', 'circle'],
      table: { type: { summary: "'square' | 'circle'" }, defaultValue: { summary: "'square'" } },
    },
    tone: {
      control: 'select',
      options: [undefined, 'neutral', 'accent', 'success', 'warning', 'danger'],
    },
  },
} satisfies Meta<typeof PixelMatrix>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Levels: Story = {
  args: { pattern: ['123456789', '987654321'], label: 'Brightness ramp', tone: 'accent' },
};

export const Animated: Story = {
  args: {
    pattern: undefined,
    label: 'Equaliser',
    tone: 'accent',
    shape: 'circle',
    frames: [
      ['....#', '..#.#', '#.###', '#####'],
      ['..#..', '#.#..', '###.#', '#####'],
      ['#....', '#..#.', '#.###', '#####'],
      ['...#.', '.#.#.', '####.', '#####'],
    ],
    interval: 180,
  },
};
