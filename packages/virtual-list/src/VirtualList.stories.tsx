import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import pkg from '../package.json' with { type: 'json' };
import { VirtualList } from './VirtualList.js';
import './virtual-list.css';

interface LogLine {
  id: number;
  level: 'info' | 'warn' | 'error';
  message: string;
}

const levels = ['info', 'info', 'info', 'warn', 'error'] as const;
const lines: LogLine[] = Array.from({ length: 10_000 }, (_, i) => ({
  id: i,
  level: levels[i % levels.length] ?? 'info',
  message: `[${String(i).padStart(5, '0')}] worker-${i % 8} processed batch ${i * 7}`,
}));

const meta = {
  title: 'Data display/VirtualList',
  component: VirtualList<LogLine>,
  tags: ['autodocs'],
  parameters: { pixelui: { name: pkg.name, version: pkg.version } },
  args: {
    'aria-label': 'Build log',
    items: lines,
    itemSize: 40,
    getKey: (line) => line.id,
    children: (line) => (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          height: '100%',
          paddingInline: 12,
          fontFamily: 'var(--pxl-font-mono)',
          borderBlockEnd: '1px solid var(--pxl-border)',
        }}
      >
        <span style={{ flex: '0 0 5ch', color: 'var(--pxl-fg-muted)' }}>{line.level}</span>
        {line.message}
      </div>
    ),
  },
  decorators: [
    (Story) => (
      <div
        style={{
          inlineSize: 'min(560px, calc(100vw - 32px))',
          maxInlineSize: '100%',
          boxSizing: 'border-box',
          background: 'var(--pxl-bg)',
          border: '1px solid var(--pxl-border)',
        }}
      >
        {Story()}
      </div>
    ),
  ],
} satisfies Meta<typeof VirtualList<LogLine>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    const list = canvas.getByRole('list', { name: 'Build log' });
    await expect(list.clientWidth).toBeGreaterThan(0);
    await expect(canvas.getByText(lines[0]?.message ?? '')).toBeVisible();
  },
};

export const VariableHeights: Story = {
  args: {
    itemSize: (line) => (line.level === 'error' ? 64 : 44),
    children: (line) => (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          height: '100%',
          paddingInline: 12,
          paddingBlock: 4,
          boxSizing: 'border-box',
          borderBlockEnd: '1px solid var(--pxl-border)',
          background: line.level === 'error' ? 'var(--pxl-danger-subtle)' : undefined,
        }}
      >
        <div>{line.message}</div>
        {line.level === 'error' && <div style={{ color: 'var(--pxl-fg-muted)' }}>Retrying…</div>}
      </div>
    ),
  },
};

export const InteractiveRows: Story = {
  args: {
    'aria-label': 'Workers',
    items: lines.slice(0, 500),
    itemSize: 40,
    children: (line) => (
      <label
        style={{ display: 'flex', alignItems: 'center', gap: 8, height: '100%', paddingInline: 12 }}
      >
        <input type="checkbox" /> {line.message}
      </label>
    ),
  },
};
