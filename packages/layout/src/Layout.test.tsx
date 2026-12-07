import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Container } from './Container.js';
import { Grid } from './Grid.js';
import { Stack } from './Stack.js';

describe('Stack', () => {
  it('renders the requested element with layout state', () => {
    render(
      <Stack as="ul" direction="row" gap={2} wrap aria-label="tags">
        <li>a</li>
      </Stack>,
    );
    const list = screen.getByRole('list', { name: 'tags' });
    expect(list).toHaveAttribute('data-direction', 'row');
    expect(list).toHaveAttribute('data-gap', '2');
    expect(list).toHaveAttribute('data-wrap');
  });

  it('keeps list semantics on unstyled lists, unless the role is overridden', () => {
    const { rerender } = render(<Stack as="ol" />);
    expect(screen.getByRole('list')).toHaveAttribute('role', 'list');
    rerender(<Stack as="ul" role="tablist" />);
    expect(screen.getByRole('tablist')).toBeInTheDocument();
    rerender(<Stack />);
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });
});

describe('Grid', () => {
  it('uses a fixed column count by default', () => {
    render(<Grid columns={3} data-testid="grid" />);
    expect(screen.getByTestId('grid').style.getPropertyValue('--_cols')).toBe('3');
  });

  it('switches to auto-fill columns with minChildWidth', () => {
    render(<Grid minChildWidth="12rem" data-testid="grid" />);
    const grid = screen.getByTestId('grid');
    expect(grid).toHaveAttribute('data-auto');
    expect(grid.style.getPropertyValue('--_min')).toBe('12rem');
  });

  it('keeps list semantics when rendered as a list', () => {
    render(<Grid as="ul" />);
    expect(screen.getByRole('list')).toHaveAttribute('role', 'list');
  });
});

describe('Container', () => {
  it('renders semantic elements', () => {
    render(<Container as="main" size="sm" />);
    expect(screen.getByRole('main')).toHaveAttribute('data-size', 'sm');
  });
});
