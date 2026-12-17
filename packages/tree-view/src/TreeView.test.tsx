import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { TreeView, type TreeViewItem } from './TreeView.js';

const items: TreeViewItem[] = [
  {
    id: 'src',
    label: 'src',
    children: [
      { id: 'app', label: 'App.tsx' },
      { id: 'lib', label: 'lib', children: [{ id: 'utils', label: 'utils.ts' }] },
    ],
  },
  { id: 'readme', label: 'README.md' },
  { id: 'secret', label: 'secret.env', disabled: true },
];

function Controlled() {
  const [value, setValue] = useState<string | null>('app');
  const [expanded, setExpanded] = useState(['src']);
  return (
    <TreeView
      aria-label="Files"
      items={items}
      value={value}
      onValueChange={setValue}
      expanded={expanded}
      onExpandedChange={setExpanded}
    />
  );
}

const item = (name: string) => screen.getByRole('treeitem', { name });

describe('TreeView', () => {
  it('exposes the tree structure', () => {
    render(<TreeView aria-label="Files" items={items} defaultExpanded={['src']} />);
    expect(screen.getByRole('tree', { name: 'Files' })).toBeInTheDocument();
    expect(item('src')).toHaveAttribute('aria-expanded', 'true');
    expect(item('lib')).toHaveAttribute('aria-expanded', 'false');
    expect(item('App.tsx')).toHaveAttribute('aria-level', '2');
    expect(item('App.tsx')).toHaveAttribute('aria-posinset', '1');
    expect(item('App.tsx')).not.toHaveAttribute('aria-expanded');
    expect(screen.queryByRole('treeitem', { name: 'utils.ts' })).toBeNull();
    expect(item('src')).toHaveAttribute('tabindex', '0');
    expect(item('README.md')).toHaveAttribute('tabindex', '-1');
  });

  it('moves, expands and collapses with arrow keys', async () => {
    const user = userEvent.setup();
    render(<TreeView aria-label="Files" items={items} />);
    await user.tab();
    expect(item('src')).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(item('src')).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard('{ArrowRight}');
    expect(item('App.tsx')).toHaveFocus();
    await user.keyboard('{ArrowDown}{ArrowRight}{ArrowRight}');
    expect(item('utils.ts')).toHaveFocus();
    await user.keyboard('{ArrowLeft}');
    expect(item('lib')).toHaveFocus();
    await user.keyboard('{ArrowLeft}');
    expect(item('lib')).toHaveAttribute('aria-expanded', 'false');
    await user.keyboard('{End}');
    expect(item('secret.env')).toHaveFocus();
    await user.keyboard('{Home}');
    expect(item('src')).toHaveFocus();
    await user.keyboard('{ArrowUp}');
    expect(item('src')).toHaveFocus();
  });

  it('selects with Enter, Space and click, but not disabled items', async () => {
    const onValueChange = vi.fn();
    const user = userEvent.setup();
    render(<TreeView aria-label="Files" items={items} onValueChange={onValueChange} />);
    await user.click(screen.getByText('README.md'));
    expect(item('README.md')).toHaveAttribute('aria-selected', 'true');
    expect(item('README.md')).toHaveFocus();
    expect(onValueChange).toHaveBeenLastCalledWith('readme', items[1]);
    await user.keyboard('{ArrowDown} ');
    expect(item('secret.env')).toHaveAttribute('aria-disabled', 'true');
    expect(item('README.md')).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{Home}{Enter}');
    expect(item('src')).toHaveAttribute('aria-selected', 'true');
    expect(item('src')).toHaveAttribute('aria-expanded', 'true');
  });

  it('jumps to the next item starting with a typed character', async () => {
    const user = userEvent.setup();
    render(<TreeView aria-label="Files" items={items} />);
    await user.tab();
    await user.keyboard('r');
    expect(item('README.md')).toHaveFocus();
  });

  it('can be controlled', async () => {
    const user = userEvent.setup();
    render(<Controlled />);
    expect(item('App.tsx')).toHaveAttribute('aria-selected', 'true');
    expect(item('App.tsx')).toHaveAttribute('tabindex', '0');
    await user.click(screen.getByText('src'));
    expect(screen.queryByRole('treeitem', { name: 'App.tsx' })).toBeNull();
    expect(item('src')).toHaveAttribute('aria-selected', 'true');
  });

  it('moves focus to the nearest visible ancestor when a branch closes from outside', () => {
    const view = (expanded: string[]) => (
      <TreeView aria-label="Files" items={items} expanded={expanded} />
    );
    const { rerender } = render(view(['src', 'lib']));
    item('utils.ts').focus();
    rerender(view([]));
    expect(item('src')).toHaveFocus();
    expect(item('src')).toHaveAttribute('tabindex', '0');
  });
});
