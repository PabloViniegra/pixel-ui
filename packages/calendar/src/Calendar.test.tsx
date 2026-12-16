import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { Calendar } from './Calendar.js';
import { addMonths, parseISODate, toISODate } from './date.js';

const day = (name: string) => screen.getByRole('button', { name });

describe('Calendar', () => {
  it('brings an outside value change into view', () => {
    const { rerender } = render(
      <Calendar locale="en-US" value={new Date(2026, 0, 10)} onValueChange={() => {}} />,
    );
    rerender(<Calendar locale="en-US" value={new Date(2026, 4, 20)} onValueChange={() => {}} />);
    expect(screen.getByRole('heading', { name: 'May 2026' })).toBeInTheDocument();
    expect(day('Wednesday, May 20, 2026')).toHaveAttribute('tabindex', '0');
  });

  it('names months on the Gregorian grid even for locales with another calendar', () => {
    render(<Calendar locale="fa-IR" defaultMonth={new Date(2026, 11, 1)} />);
    const expected = new Intl.DateTimeFormat('fa-IR', {
      month: 'long',
      year: 'numeric',
      calendar: 'gregory',
    }).format(new Date(2026, 11, 1));
    expect(screen.getByRole('heading', { name: expected })).toBeInTheDocument();
  });

  it('selects a day and moves between days and months with the keyboard', async () => {
    const onChange = vi.fn();
    render(
      <Calendar
        locale="en-US"
        weekStartsOn={0}
        defaultValue={new Date(2026, 0, 31)}
        onValueChange={onChange}
      />,
    );
    expect(screen.getByRole('heading', { name: 'January 2026' })).toBeInTheDocument();
    const selected = day('Saturday, January 31, 2026');
    expect(selected).toHaveAttribute('tabindex', '0');

    selected.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(day('Sunday, February 1, 2026')).toHaveFocus();
    expect(screen.getByRole('heading', { name: 'February 2026' })).toBeInTheDocument();

    await userEvent.keyboard('{PageUp}{Enter}');
    expect(onChange).toHaveBeenCalledWith(new Date(2026, 0, 1));
  });

  it('picks a range in two clicks, in either order', async () => {
    const onChange = vi.fn();
    render(
      <Calendar
        mode="range"
        locale="en-US"
        defaultMonth={new Date(2026, 2, 1)}
        onValueChange={onChange}
      />,
    );
    await userEvent.click(day('Friday, March 20, 2026'));
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.click(day('Tuesday, March 10, 2026'));
    expect(onChange).toHaveBeenCalledWith({
      start: new Date(2026, 2, 10),
      end: new Date(2026, 2, 20),
    });
  });

  it('does not select days outside min and max', async () => {
    const onChange = vi.fn();
    render(
      <Calendar
        locale="en-US"
        defaultMonth={new Date(2026, 2, 1)}
        min={new Date(2026, 2, 5)}
        onValueChange={onChange}
      />,
    );
    const early = day('Wednesday, March 4, 2026');
    expect(early).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(early);
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Previous month' })).toBeDisabled();
  });
});

describe('Calendar hydration', () => {
  it('hydrates in a fixed locale and marks today only on the client, so server differences do not mismatch', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const language = vi.spyOn(navigator, 'language', 'get').mockReturnValue('es-ES');
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    const container = document.createElement('div');
    let root: Root | undefined;
    try {
      const ui = <Calendar />;
      vi.setSystemTime(new Date(2026, 2, 20, 12));
      container.innerHTML = renderToString(ui);
      expect(container.querySelector('[aria-current]')).toBeNull();
      expect(container.querySelector('h2')).toHaveTextContent('March 2026');

      vi.setSystemTime(new Date(2026, 2, 21, 12));
      document.body.append(container);
      const onRecoverableError = vi.fn();
      root = await act(async () => hydrateRoot(container, ui, { onRecoverableError }));
      expect(onRecoverableError).not.toHaveBeenCalled();
      expect(errors).not.toHaveBeenCalled();
      expect(screen.getByRole('heading')).toHaveTextContent('marzo de 2026');
      const today = day('sábado, 21 de marzo de 2026');
      expect(today).toHaveAttribute('aria-current', 'date');
      expect(today).toHaveAttribute('tabindex', '0');
    } finally {
      act(() => root?.unmount());
      container.remove();
      language.mockRestore();
      errors.mockRestore();
      vi.useRealTimers();
    }
  });
});

describe('date helpers', () => {
  it('round-trips ISO dates and rejects impossible ones', () => {
    expect(toISODate(parseISODate('2024-02-29') as Date)).toBe('2024-02-29');
    expect(parseISODate('2026-02-29')).toBeNull();
  });

  it('clamps the day when adding months', () => {
    expect(addMonths(new Date(2026, 0, 31), 1)).toEqual(new Date(2026, 1, 28));
  });

  it('marks the range start as selected while the end is picked', async () => {
    render(<Calendar mode="range" locale="en-US" defaultMonth={new Date(2026, 2, 1)} />);
    await userEvent.click(day('Friday, March 20, 2026'));
    expect(day('Friday, March 20, 2026').closest('td')).toHaveAttribute('aria-selected', 'true');
  });
});
