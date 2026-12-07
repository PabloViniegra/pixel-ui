import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EmptyState } from './EmptyState.js';

describe('EmptyState', () => {
  it('renders the title as a heading with its description and actions', () => {
    render(
      <EmptyState title="No projects" description="Create one to start." headingLevel={2}>
        <button type="button">New project</button>
      </EmptyState>,
    );
    expect(screen.getByRole('heading', { level: 2, name: 'No projects' })).toBeInTheDocument();
    expect(screen.getByText('Create one to start.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'New project' })).toBeInTheDocument();
  });

  it('hides the decorative icon from assistive technology', () => {
    render(<EmptyState title="Empty" icon={<svg data-testid="icon" />} />);
    expect(screen.getByTestId('icon').parentElement).toHaveAttribute('aria-hidden', 'true');
  });
});
