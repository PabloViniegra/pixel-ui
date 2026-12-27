import { FileIcon, FolderIcon } from '@pablo-v/pixel-icons';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import pkg from '../package.json' with { type: 'json' };
import { TreeView, type TreeViewItem } from './TreeView.js';
import '@pablo-v/pixel-icons/style.css';
import './tree-view.css';

const file = (id: string, label = id): TreeViewItem => ({ id, label, icon: <FileIcon /> });
const folder = (id: string, children: TreeViewItem[]): TreeViewItem => ({
  id,
  label: id,
  icon: <FolderIcon />,
  children,
});

const items: TreeViewItem[] = [
  folder('packages', [
    folder('button', [file('Button.tsx'), file('button.css')]),
    folder('tree-view', [file('TreeView.tsx'), file('tree-view.css')]),
  ]),
  folder('apps', [folder('docs', [file('main.ts')])]),
  file('package.json'),
  { ...file('.env.local'), disabled: true },
];

const meta = {
  title: 'Data display/TreeView',
  component: TreeView,
  tags: ['autodocs'],
  parameters: { pixelui: { name: pkg.name, version: pkg.version } },
  args: { items, 'aria-label': 'Repository files', defaultExpanded: ['packages', 'button'] },
  decorators: [(Story) => <div style={{ maxWidth: 320 }}>{Story()}</div>],
} satisfies Meta<typeof TreeView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Controlled: Story = {
  render: (args) => {
    const [value, setValue] = useState<string | null>('Button.tsx');
    return (
      <div style={{ display: 'grid', gap: 12 }}>
        <TreeView {...args} value={value} onValueChange={setValue} />
        <p style={{ margin: 0, color: 'var(--pxl-fg-muted)', fontSize: 'var(--pxl-text-sm)' }}>
          Open file: {value ?? 'none'}
        </p>
      </div>
    );
  },
};

export const RightToLeft: Story = {
  decorators: [(Story) => <div dir="rtl">{Story()}</div>],
};
