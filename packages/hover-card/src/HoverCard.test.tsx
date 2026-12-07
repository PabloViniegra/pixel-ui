import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HoverCard } from './HoverCard.js';

const card = () => screen.queryByText('Profile preview');

function setup() {
  render(
    <HoverCard content="Profile preview" openDelay={500} closeDelay={250}>
      <a href="#ada">@ada</a>
    </HoverCard>,
  );
  return screen.getByRole('link');
}

describe('HoverCard', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('opens after the hover delay and closes after leaving', () => {
    vi.useFakeTimers();
    const link = setup();
    fireEvent.pointerEnter(link, { pointerType: 'mouse' });
    act(() => vi.advanceTimersByTime(400));
    expect(card()).toBeNull();
    act(() => vi.advanceTimersByTime(100));
    expect(card()).toBeInTheDocument();
    expect(link).toHaveAttribute('aria-describedby', card()?.id);

    fireEvent.pointerLeave(link);
    fireEvent.pointerEnter(card() as HTMLElement);
    act(() => vi.advanceTimersByTime(300));
    expect(card()).toBeInTheDocument();
    fireEvent.pointerLeave(card() as HTMLElement);
    act(() => vi.advanceTimersByTime(250));
    expect(card()).toBeNull();
  });

  it('stays open while hovered when focus inside it moves to nothing', () => {
    vi.useFakeTimers();
    render(
      <HoverCard content={<a href="#profile">View profile</a>} openDelay={0}>
        <a href="#ada">@ada</a>
      </HoverCard>,
    );
    fireEvent.pointerEnter(screen.getByRole('link', { name: '@ada' }), { pointerType: 'mouse' });
    act(() => vi.advanceTimersByTime(0));
    const inner = screen.getByRole('link', { name: 'View profile' });
    fireEvent.pointerEnter(inner);
    fireEvent.blur(inner, { relatedTarget: null });
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.getByRole('link', { name: 'View profile' })).toBeInTheDocument();
  });

  it('ignores touch', () => {
    vi.useFakeTimers();
    fireEvent.pointerEnter(setup(), { pointerType: 'touch' });
    act(() => vi.advanceTimersByTime(1000));
    expect(card()).toBeNull();
  });

  it('opens on keyboard focus and closes on Escape', async () => {
    // jsdom does not implement :focus-visible.
    const matches = Element.prototype.matches;
    vi.spyOn(Element.prototype, 'matches').mockImplementation(function (this: Element, s) {
      return s === ':focus-visible' || matches.call(this, s);
    });
    setup();
    await userEvent.tab();
    expect(await screen.findByText('Profile preview')).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(card()).toBeNull();
  });

  it('closes when keyboard focus leaves the card', async () => {
    const matches = Element.prototype.matches;
    vi.spyOn(Element.prototype, 'matches').mockImplementation(function (this: Element, s) {
      return s === ':focus-visible' || matches.call(this, s);
    });
    render(
      <>
        <HoverCard content={<a href="#profile">View profile</a>}>
          <a href="#ada">@ada</a>
        </HoverCard>
        <button type="button">Next</button>
      </>,
    );
    await userEvent.tab();
    const inner = await screen.findByRole('link', { name: 'View profile' });
    await userEvent.tab();
    expect(inner).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus();
    await waitFor(() => expect(screen.queryByText('View profile')).toBeNull());
  });
});
