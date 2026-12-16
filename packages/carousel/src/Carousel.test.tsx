import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { Carousel } from './Carousel.js';

beforeAll(() => {
  Element.prototype.scrollTo = () => {};
});

afterEach(() => {
  vi.useRealTimers();
});

const slides = ['Mountains', 'Coast', 'Forest'].map((name) => <p key={name}>{name}</p>);

describe('Carousel', () => {
  it('exposes the carousel, its slides and hides the ones out of view', () => {
    render(<Carousel aria-label="Destinations">{slides}</Carousel>);
    expect(screen.getByRole('region', { name: 'Destinations' })).toHaveAttribute(
      'aria-roledescription',
      'carousel',
    );
    const first = screen.getByRole('group', { name: '1 of 3' });
    expect(first).toHaveAttribute('aria-roledescription', 'slide');
    expect(first).not.toHaveAttribute('inert');
    expect(screen.getByText('Coast').parentElement).toHaveAttribute('inert');
    expect(screen.getByRole('button', { name: 'Previous slide' })).toBeDisabled();
  });

  it('moves with the buttons and the picker, and stops at the ends without loop', () => {
    const onValueChange = vi.fn();
    render(
      <Carousel aria-label="Destinations" onValueChange={onValueChange}>
        {slides}
      </Carousel>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Next slide' }));
    expect(onValueChange).toHaveBeenLastCalledWith(1);
    fireEvent.click(screen.getByRole('button', { name: '3 of 3' }));
    expect(onValueChange).toHaveBeenLastCalledWith(2);
    expect(screen.getByRole('button', { name: '3 of 3' })).toHaveAttribute('aria-current', 'true');
    expect(screen.getByRole('button', { name: 'Next slide' })).toBeDisabled();
    expect(screen.getByText('Forest').parentElement).not.toHaveAttribute('inert');
  });

  it('wraps around with loop', () => {
    const onValueChange = vi.fn();
    render(
      <Carousel aria-label="Destinations" loop value={0} onValueChange={onValueChange}>
        {slides}
      </Carousel>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Previous slide' }));
    expect(onValueChange).toHaveBeenLastCalledWith(2);
  });

  it('rotates, pauses while focused and stops for good with the pause button', () => {
    vi.useFakeTimers();
    const onValueChange = vi.fn();
    render(
      <Carousel aria-label="Destinations" autoplay={1000} onValueChange={onValueChange}>
        {slides}
      </Carousel>,
    );
    const track = screen.getByText('Mountains').closest('[aria-live]');
    expect(track).toHaveAttribute('aria-live', 'off');
    act(() => vi.advanceTimersByTime(1000));
    expect(onValueChange).toHaveBeenLastCalledWith(1);

    const pause = screen.getByRole('button', { name: 'Stop slide rotation' });
    act(() => pause.focus());
    act(() => vi.advanceTimersByTime(3000));
    expect(onValueChange).toHaveBeenCalledTimes(1);

    fireEvent.click(pause);
    act(() => pause.blur());
    act(() => vi.advanceTimersByTime(3000));
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(track).toHaveAttribute('aria-live', 'polite');
    expect(screen.getByRole('button', { name: 'Start slide rotation' })).toBeInTheDocument();
  });

  it('renders no controls for a single slide', () => {
    render(
      <Carousel aria-label="Destinations">
        <p>Only</p>
      </Carousel>,
    );
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
