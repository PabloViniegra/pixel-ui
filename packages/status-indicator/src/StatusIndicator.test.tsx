import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StatusIndicator } from './StatusIndicator.js';

describe('StatusIndicator', () => {
  it('shows the label next to a decorative shape', () => {
    const { container } = render(<StatusIndicator tone="success">Operational</StatusIndicator>);
    expect(screen.getByText('Operational')).toBeInTheDocument();
    expect(container.querySelector('.pxl-status-indicator__shape')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
    expect(container.firstChild).toHaveAttribute('data-tone', 'success');
    expect(container.firstChild).not.toHaveAttribute('role');
  });

  it('is an image named by aria-label when it has no visible label', () => {
    render(<StatusIndicator tone="danger" aria-label="Offline" />);
    expect(screen.getByRole('img', { name: 'Offline' })).toBeInTheDocument();
  });

  it('announces label changes when live', () => {
    const { rerender } = render(<StatusIndicator live>Deploying</StatusIndicator>);
    rerender(
      <StatusIndicator live tone="success">
        Ready
      </StatusIndicator>,
    );
    expect(screen.getByRole('status')).toHaveTextContent('Ready');
  });

  it('marks the shape for the pulse animation', () => {
    const { container } = render(<StatusIndicator pulse>Recording</StatusIndicator>);
    expect(container.querySelector('[data-pulse]')).not.toBeNull();
  });
});
