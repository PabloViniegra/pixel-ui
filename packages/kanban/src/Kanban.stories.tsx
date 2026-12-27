import { Avatar } from '@pablo-v/avatar';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import pkg from '../package.json' with { type: 'json' };
import { Kanban, type KanbanColumn } from './Kanban.js';
import '@pablo-v/avatar/style.css';
import '@pablo-v/menu/style.css';
import '@pablo-v/pixel-icons/style.css';
import './kanban.css';

interface Task {
  id: string;
  title: string;
  owner: string;
}

const board: KanbanColumn<Task>[] = [
  {
    id: 'todo',
    title: 'To do',
    items: [
      { id: 't1', title: 'Write migration guide', owner: 'Ana' },
      { id: 't2', title: 'Audit focus styles', owner: 'Luis' },
      { id: 't3', title: 'Add RTL stories', owner: 'Ana' },
    ],
  },
  {
    id: 'doing',
    title: 'In progress',
    items: [{ id: 't4', title: 'Carousel autoplay', owner: 'Marta' }],
  },
  { id: 'review', title: 'Review', items: [] },
  {
    id: 'done',
    title: 'Done',
    items: [{ id: 't5', title: 'Tree view', owner: 'Luis' }],
  },
];

const card = (task: Task) => (
  <div style={{ display: 'grid', gap: 8, paddingBlockEnd: 4 }}>
    <span style={{ fontWeight: 500 }}>{task.title}</span>
    <span
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        color: 'var(--pxl-fg-muted)',
        fontSize: 'var(--pxl-text-xs)',
      }}
    >
      <Avatar size="xs" name={task.owner} aria-hidden="true" />
      {task.owner}
    </span>
  </div>
);

const meta = {
  title: 'Data display/Kanban',
  component: Kanban<Task>,
  tags: ['autodocs'],
  parameters: { pixelui: { name: pkg.name, version: pkg.version } },
  args: {
    'aria-label': 'Sprint board',
    defaultValue: board,
    getItemLabel: (task) => task.title,
    children: card,
  },
} satisfies Meta<typeof Kanban<Task>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Controlled: Story = {
  render: (args) => {
    const [value, setValue] = useState(board);
    const [last, setLast] = useState('Nothing moved yet');
    return (
      <div style={{ display: 'grid', gap: 12 }}>
        <Kanban
          {...args}
          value={value}
          onValueChange={(next, { item, to }) => {
            setValue(next);
            setLast(`${item.title} → ${next.find((c) => c.id === to.columnId)?.title}`);
          }}
        />
        <p style={{ margin: 0, color: 'var(--pxl-fg-muted)', fontSize: 'var(--pxl-text-sm)' }}>
          {last}
        </p>
      </div>
    );
  },
};

export const RightToLeft: Story = {
  decorators: [(Story) => <div dir="rtl">{Story()}</div>],
};
