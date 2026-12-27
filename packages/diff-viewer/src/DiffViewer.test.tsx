import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { DiffViewer } from './DiffViewer.js';
import { diffLines } from './diff.js';

const lines = (n: number, prefix = 'line') =>
  Array.from({ length: n }, (_, i) => `${prefix} ${i + 1}`).join('\n');

describe('diffLines', () => {
  it('marks removed, added and kept lines with both line numbers', () => {
    expect(diffLines('a\nb\nc\n', 'a\nB\nc\nd\n')).toEqual([
      { type: 'equal', text: 'a', oldLine: 1, newLine: 1 },
      { type: 'remove', text: 'b', oldLine: 2 },
      { type: 'add', text: 'B', newLine: 2 },
      { type: 'equal', text: 'c', oldLine: 3, newLine: 3 },
      { type: 'add', text: 'd', newLine: 4 },
    ]);
  });

  it('handles empty sides and CRLF', () => {
    expect(diffLines('', 'x')).toEqual([{ type: 'add', text: 'x', newLine: 1, noNewline: true }]);
    expect(diffLines('x\r\ny', 'x\ny')).toEqual([
      { type: 'equal', text: 'x', oldLine: 1, newLine: 1 },
      { type: 'equal', text: 'y', oldLine: 2, newLine: 2 },
    ]);
  });

  it('keeps the longest common subsequence', () => {
    const result = diffLines(lines(200), lines(200).replace('line 100', 'changed'));
    expect(result.filter((l) => l.type !== 'equal')).toEqual([
      { type: 'remove', text: 'line 100', oldLine: 100 },
      { type: 'add', text: 'changed', newLine: 100 },
    ]);
  });

  it('keeps shared lines when the edit distance exceeds the in-memory trace budget', () => {
    const result = diffLines(
      `${lines(160, 'old')}\nshared\n${lines(160, 'removed')}\n`,
      `${lines(160, 'new')}\nshared\n${lines(160, 'added')}\n`,
    );
    expect(result.filter((line) => line.type === 'equal')).toEqual([
      { type: 'equal', text: 'shared', oldLine: 161, newLine: 161 },
    ]);
    expect(result.filter((line) => line.type === 'remove')).toHaveLength(320);
    expect(result.filter((line) => line.type === 'add')).toHaveLength(320);
  });

  it('diffs huge files with scattered edits without the quadratic alignment', () => {
    const old = Array.from({ length: 30_000 }, (_, i) => `line ${i}`);
    const next = old.map((line, i) => (i % 50 === 0 ? `changed ${i}` : line));
    next.splice(1000, 0, ...lines(300, 'inserted').split('\n'));
    const started = performance.now();
    const result = diffLines(old.join('\n'), next.join('\n'));
    expect(performance.now() - started).toBeLessThan(2000);
    expect(result.filter((line) => line.type === 'equal')).toHaveLength(29_400);
    expect(result.filter((line) => line.type === 'remove')).toHaveLength(600);
    expect(result.filter((line) => line.type === 'add')).toHaveLength(900);
  });

  it('falls back to the exact alignment for huge regions without unique lines', () => {
    const repeat = (n: number, text: string) => Array(n).fill(text).join('\n');
    const result = diffLines(
      `${repeat(200, 'q')}\n${repeat(2500, 'x')}\n`,
      `${repeat(2500, 'x')}\n${repeat(200, 'r')}\n`,
    );
    expect(result.filter((line) => line.type === 'equal')).toHaveLength(2500);
    expect(result.filter((line) => line.type === 'remove')).toHaveLength(200);
    expect(result.filter((line) => line.type === 'add')).toHaveLength(200);
  });
});

describe('DiffViewer', () => {
  it('summarises and labels changes for screen readers', () => {
    const { container } = render(
      <DiffViewer oldValue={'a\nb'} newValue={'a\nc'} oldLabel="v1" newLabel="v2" />,
    );
    expect(screen.getByText('Removed:', { exact: false }).parentElement).toHaveTextContent(
      'Removed: b',
    );
    expect(screen.getByText('Added:', { exact: false }).parentElement).toHaveTextContent(
      'Added: c',
    );
    expect(container.querySelector('.pxl-diff-viewer__files')).toHaveTextContent('v1 → v2');
    expect(screen.getByText(/\+1/)).toHaveTextContent('+1 added');
  });

  it.each([
    [1, 100, 1],
    [100, 1, 4],
    [3, 2, 3],
    [4, 0, 5],
    [0, 4, 0],
  ])('splits five cells for %i added and %i removed lines', (added, removed, addedCells) => {
    const { container } = render(
      <DiffViewer
        oldValue={`same\n${lines(removed, 'old')}`}
        newValue={`same\n${lines(added, 'new')}`}
      />,
    );
    const cells = container.querySelectorAll('.pxl-diff-viewer__ratio > i');
    expect(cells).toHaveLength(5);
    expect(container.querySelectorAll('.pxl-diff-viewer__ratio > [data-type="add"]')).toHaveLength(
      addedCells,
    );
  });

  it('shows a file name shared by both sides once', () => {
    const { container } = render(
      <DiffViewer oldValue="a" newValue="b" oldLabel="app.ts" newLabel="app.ts" />,
    );
    expect(container.querySelector('.pxl-diff-viewer__files')?.textContent).toBe('app.ts');
  });

  it('collapses unchanged runs and expands them on demand', async () => {
    const before = lines(30);
    const after = before.replace('line 15', 'line fifteen');
    render(<DiffViewer oldValue={before} newValue={after} />);
    expect(screen.queryByText('line 1')).toBeNull();
    expect(screen.getByText('line 12')).toBeInTheDocument();
    expect(screen.getByText('line 18')).toBeInTheDocument();
    expect(screen.queryByText('line 19')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Show 12 unchanged lines' }));
    expect(screen.getByText('line 30')).toBeInTheDocument();
    expect(screen.queryByText('line 1')).toBeNull();
    expect(screen.getAllByRole('button')).toHaveLength(1);
  });

  it('shows every line with an infinite context', () => {
    render(<DiffViewer oldValue={lines(30)} newValue={lines(31)} context={Infinity} />);
    expect(screen.getByText('line 1')).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('says when nothing changed', () => {
    render(<DiffViewer oldValue="same" newValue="same" emptyMessage="Identical" />);
    expect(screen.getByText('Identical')).toBeInTheDocument();
  });

  it.each([
    ['end', 'end\n', 'remove'],
    ['end\n', 'end', 'add'],
  ])('shows a change to the final newline', (oldValue, newValue, side) => {
    render(<DiffViewer oldValue={oldValue} newValue={newValue} />);
    expect(screen.queryByText('No changes')).toBeNull();
    expect(screen.getByText('No newline at end of file').closest('[data-type]')).toHaveAttribute(
      'data-type',
      side,
    );
  });
});
