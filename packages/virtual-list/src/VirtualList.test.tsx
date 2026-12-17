import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { VirtualList } from './VirtualList.js';

const items = Array.from({ length: 1000 }, (_, i) => `Row ${i + 1}`);

describe('VirtualList', () => {
  it('renders only the rows near the viewport, with their position in the whole list', () => {
    render(
      <VirtualList aria-label="Rows" items={items} itemSize={20} overscan={2}>
        {(item) => item}
      </VirtualList>,
    );
    const list = screen.getByRole('list', { name: 'Rows' });
    const rows = screen.getAllByRole('listitem');
    // jsdom has no layout, so the viewport is empty: row 1 plus the overscan.
    expect(rows).toHaveLength(3);
    expect(rows[0]).toHaveAttribute('aria-setsize', '1000');
    expect(rows[2]).toHaveAttribute('aria-posinset', '3');
    expect(list.firstElementChild).toHaveStyle({ blockSize: '20000px' });
  });

  it('moves the window when the list scrolls', () => {
    render(
      <VirtualList aria-label="Rows" items={items} itemSize={20} overscan={1}>
        {(item) => item}
      </VirtualList>,
    );
    const list = screen.getByRole('list');
    list.scrollTop = 2000;
    fireEvent.scroll(list);
    expect(screen.getAllByRole('listitem').map((row) => row.textContent)).toEqual([
      'Row 100',
      'Row 101',
      'Row 102',
    ]);
    expect(screen.getByText('Row 101')).toHaveStyle({ insetBlockStart: '2000px' });
  });

  it('places rows of different sizes', () => {
    render(
      <VirtualList
        aria-label="Rows"
        items={['a', 'b', 'c']}
        itemSize={(item) => (item === 'a' ? 50 : 30)}
      >
        {(item) => item}
      </VirtualList>,
    );
    expect(screen.getByText('c')).toHaveStyle({ insetBlockStart: '80px', blockSize: '30px' });
    expect(screen.getByRole('list').firstElementChild).toHaveStyle({ blockSize: '110px' });
  });

  it('keeps the focused row mounted after it scrolls out of view', () => {
    render(
      <VirtualList aria-label="Rows" items={items} itemSize={20} overscan={0}>
        {(item) => (
          <button type="button" data-index="99">
            {item}
          </button>
        )}
      </VirtualList>,
    );
    const button = screen.getByRole('button', { name: 'Row 1' });
    button.focus();
    const list = screen.getByRole('list');
    list.scrollTop = 5000;
    fireEvent.scroll(list);
    expect(button).toBeInTheDocument();
    expect(button).toHaveFocus();
    expect(screen.getByRole('button', { name: 'Row 251' })).toBeInTheDocument();
    // The kept row stays in reading order, before the rows in view.
    expect(screen.getAllByRole('listitem').map((row) => row.getAttribute('aria-posinset'))).toEqual(
      ['1', '251'],
    );
  });

  it('follows the focused row by key when the data is reordered', () => {
    const view = (data: string[]) => (
      <VirtualList
        aria-label="Rows"
        items={data}
        itemSize={20}
        overscan={0}
        getKey={(item) => item}
      >
        {(item) => <button type="button">{item}</button>}
      </VirtualList>
    );
    const { rerender } = render(view(items));
    const button = screen.getByRole('button', { name: 'Row 1' });
    button.focus();
    rerender(view([...items.slice(1), 'Row 1']));
    expect(button).toHaveFocus();
    expect(button.parentElement).toHaveAttribute('aria-posinset', '1000');
  });
});
