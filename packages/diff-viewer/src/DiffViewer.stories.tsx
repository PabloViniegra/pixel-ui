import type { Meta, StoryObj } from '@storybook/react-vite';
import pkg from '../package.json' with { type: 'json' };
import { DiffViewer } from './DiffViewer.js';
import './diff-viewer.css';

const before = `{
  "name": "@acme/web",
  "version": "1.4.0",
  "private": true,
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "test": "vitest run",
    "lint": "biome check ."
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  }
}
`;

const after = `{
  "name": "@acme/web",
  "version": "1.5.0",
  "private": true,
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "test": "vitest run",
    "lint": "biome check ."
  },
  "dependencies": {
    "@pablo-v/react": "^1.0.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  }
}
`;

const meta = {
  title: 'Data display/DiffViewer',
  component: DiffViewer,
  tags: ['autodocs'],
  parameters: { pixelui: { name: pkg.name, version: pkg.version } },
  args: { oldValue: before, newValue: after, oldLabel: 'package.json', newLabel: 'package.json' },
} satisfies Meta<typeof DiffViewer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const FullContext: Story = { args: { context: Number.POSITIVE_INFINITY } };

export const NoChanges: Story = { args: { newValue: before } };

export const Narrow: Story = {
  decorators: [(Story) => <div style={{ maxWidth: 320 }}>{Story()}</div>],
};
