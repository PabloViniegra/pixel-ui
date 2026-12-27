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

  it('rotates, and focus stops it until the user presses play', () => {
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

    act(() => screen.getByRole('button', { name: 'Next slide' }).focus());
    act(() => (document.activeElement as HTMLElement).blur());
    act(() => vi.advanceTimersByTime(3000));
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(track).toHaveAttribute('aria-live', 'polite');

    const play = screen.getByRole('button', { name: 'Start slide rotation' });
    act(() => play.focus());
    fireEvent.click(play);
    act(() => vi.advanceTimersByTime(1000));
    expect(onValueChange).toHaveBeenLastCalledWith(2);
    expect(screen.getByRole('button', { name: 'Stop slide rotation' })).toHaveFocus();
  });

  it('keeps the time left on the slide when its parent re-renders', () => {
    vi.useFakeTimers();
    const onValueChange = vi.fn();
    const carousel = () => (
      <Carousel aria-label="Destinations" autoplay={1000} onValueChange={onValueChange}>
        {slides}
      </Carousel>
    );
    const { rerender } = render(carousel());
    act(() => vi.advanceTimersByTime(600));
    rerender(carousel());
    act(() => vi.advanceTimersByTime(400));
    expect(onValueChange).toHaveBeenLastCalledWith(1);
    act(() => vi.advanceTimersByTime(1000));
    act(() => vi.advanceTimersByTime(1000));
    expect(onValueChange.mock.calls).toEqual([[1], [2], [0]]);
  });

  it('stops for good when the pause button is clicked from outside', () => {
    vi.useFakeTimers();
    const onValueChange = vi.fn();
    render(
      <Carousel aria-label="Destinations" autoplay={1000} onValueChange={onValueChange}>
        {slides}
      </Carousel>,
    );
    const pause = screen.getByRole('button', { name: 'Stop slide rotation' });
    // A mouse press focuses the button before the click lands.
    act(() => pause.focus());
    fireEvent.click(pause);
    act(() => vi.advanceTimersByTime(3000));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(pause).toHaveAccessibleName('Start slide rotation');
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
