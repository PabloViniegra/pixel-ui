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
  argTypes: {
    shape: { control: 'inline-radio', options: ['square', 'circle'] },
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
