import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Marquee } from './Marquee.js';

describe('Marquee', () => {
  it('exposes the content once and hides the looping copy', () => {
    render(
      <Marquee>
        <a href="/acme">Acme</a>
      </Marquee>,
    );
    expect(screen.getAllByRole('link', { name: 'Acme' })).toHaveLength(1);
    expect(screen.getAllByText('Acme', { selector: 'a' })).toHaveLength(2);
  });

  it('maps duration and direction to the animation', () => {
    render(<Marquee duration={12} direction="right" data-testid="m" />);
    const marquee = screen.getByTestId('m');
    expect(marquee.style.getPropertyValue('--_duration')).toBe('12s');
    expect(marquee).toHaveAttribute('data-direction', 'right');
  });

  it('is focusable and can be paused from outside', () => {
    render(<Marquee paused controls={false} data-testid="m" />);
    const marquee = screen.getByTestId('m');
    expect(marquee.querySelector('[tabindex="0"]')).not.toBeNull();
    expect(marquee).toHaveAttribute('data-paused');
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('pauses and resumes from its own button', () => {
    const onPausedChange = vi.fn();
    render(<Marquee data-testid="m" onPausedChange={onPausedChange} />);
    const marquee = screen.getByTestId('m');
    fireEvent.click(screen.getByRole('button', { name: 'Pause animation' }));
    expect(marquee).toHaveAttribute('data-paused');
    expect(onPausedChange).toHaveBeenLastCalledWith(true);
    fireEvent.click(screen.getByRole('button', { name: 'Play animation' }));
    expect(marquee).not.toHaveAttribute('data-paused');
  });
});
