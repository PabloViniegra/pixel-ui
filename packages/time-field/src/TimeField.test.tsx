import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { TimeField } from './TimeField.js';
import { TimePicker } from './TimePicker.js';

const segment = (name: string) => screen.getByRole('spinbutton', { name });

describe('TimeField', () => {
  it('fills segments by typing and emits a 24-hour value', async () => {
    const onChange = vi.fn();
    render(<TimeField aria-label="Start" hourCycle={24} onValueChange={onChange} />);
    expect(screen.getByRole('group', { name: 'Start' })).toBeInTheDocument();
    await userEvent.click(segment('Hour'));
    await userEvent.keyboard('9');
    expect(segment('Minute')).toHaveFocus();
    await userEvent.keyboard('05');
    expect(onChange).toHaveBeenLastCalledWith('09:05');
  });

  it('keeps midnight and steps with wrapping arrows', async () => {
    const onChange = vi.fn();
    render(
      <TimeField aria-label="Start" hourCycle={24} defaultValue="00:59" onValueChange={onChange} />,
    );
    expect(segment('Hour')).toHaveValue('00');
    await userEvent.click(segment('Minute'));
    await userEvent.keyboard('{ArrowUp}');
    expect(onChange).toHaveBeenLastCalledWith('00:00');
    await userEvent.click(segment('Hour'));
    await userEvent.keyboard('{ArrowDown}');
    expect(onChange).toHaveBeenLastCalledWith('23:00');
  });

  it('maps a 12-hour clock with a period segment', async () => {
    const onChange = vi.fn();
    render(
      <TimeField
        aria-label="Start"
        hourCycle={12}
        locale="en-US"
        defaultValue="14:30"
        onValueChange={onChange}
      />,
    );
    expect(segment('Hour')).toHaveValue('02');
    expect(segment('AM/PM')).toHaveValue('PM');
    await userEvent.click(segment('AM/PM'));
    await userEvent.keyboard('a');
    expect(onChange).toHaveBeenLastCalledWith('02:30');
    await userEvent.click(segment('Hour'));
    await userEvent.keyboard('12');
    expect(onChange).toHaveBeenLastCalledWith('00:30');
  });

  it('picks the period with the first letter of localized labels', async () => {
    const onChange = vi.fn();
    render(
      <TimeField
        aria-label="Start"
        hourCycle={12}
        locale="ar"
        defaultValue="09:00"
        onValueChange={onChange}
      />,
    );
    await userEvent.click(segment('AM/PM'));
    await userEvent.keyboard('م');
    expect(onChange).toHaveBeenLastCalledWith('21:00');
    await userEvent.click(segment('AM/PM'));
    await userEvent.keyboard('a');
    expect(onChange).toHaveBeenLastCalledWith('09:00');
  });

  it('clears with Backspace and flags times out of range', async () => {
    const onChange = vi.fn();
    render(
      <TimeField
        aria-label="Start"
        hourCycle={24}
        defaultValue="07:00"
        min="08:00"
        onValueChange={onChange}
      />,
    );
    expect(segment('Hour')).toHaveAttribute('aria-invalid', 'true');
    await userEvent.click(segment('Minute'));
    await userEvent.keyboard('{Backspace}');
    expect(onChange).toHaveBeenLastCalledWith(null);
  });
});

describe('TimeField clock changes', () => {
  it('redraws the segments when the hour cycle changes', () => {
    const { rerender } = render(<TimeField aria-label="Start" hourCycle={24} value="14:30" />);
    expect(segment('Hour')).toHaveValue('14');
    rerender(<TimeField aria-label="Start" hourCycle={12} value="14:30" />);
    expect(segment('Hour')).toHaveValue('02');
    expect(segment('AM/PM')).toHaveValue('PM');
  });

  it('hydrates in a fixed locale and then follows the browser default', async () => {
    const language = vi.spyOn(navigator, 'language', 'get').mockReturnValue('de-DE');
    const onRecoverableError = vi.fn();
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    const container = document.createElement('div');
    let root: Root | undefined;
    try {
      const ui = <TimeField aria-label="Start" defaultValue="14:30" />;
      container.innerHTML = renderToString(ui);
      document.body.append(container);
      expect(segment('Hour')).toHaveValue('02');

      root = await act(async () => hydrateRoot(container, ui, { onRecoverableError }));
      expect(onRecoverableError).not.toHaveBeenCalled();
      expect(errors).not.toHaveBeenCalled();
      expect(segment('Hour')).toHaveValue('14');
      expect(screen.queryByRole('spinbutton', { name: 'AM/PM' })).toBeNull();
    } finally {
      act(() => root?.unmount());
      container.remove();
      language.mockRestore();
      errors.mockRestore();
    }
  });
});

describe('TimePicker', () => {
  it('opens a list from the trigger, picks a time and returns focus', async () => {
    const onChange = vi.fn();
    render(
      <TimePicker
        aria-label="Start"
        hourCycle={24}
        locale="en-GB"
        min="09:00"
        max="10:00"
        interval={30}
        onValueChange={onChange}
      />,
    );
    const trigger = screen.getByRole('button', { name: 'Choose time' });
    await userEvent.click(trigger);
    const list = screen.getByRole('listbox', { name: 'Choose time' });
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual([
      '09:00',
      '09:30',
      '10:00',
    ]);
    expect(screen.getAllByRole('option')[0]).toHaveFocus();

    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(onChange).toHaveBeenLastCalledWith('09:30');
    expect(list).toHaveAttribute('data-closing');
    expect(trigger).toHaveFocus();
    expect(segment('Minute')).toHaveValue('30');
  });

  it('opens with Alt+ArrowDown and closes on Escape', async () => {
    render(<TimePicker aria-label="Start" hourCycle={24} defaultValue="12:10" />);
    await userEvent.click(segment('Hour'));
    await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}');
    expect(screen.getByRole('option', { name: '12:30' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    expect(screen.getByRole('button', { name: 'Choose time' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });

  it('starts on the last time when the value is after every option', async () => {
    render(<TimePicker aria-label="Start" hourCycle={24} locale="en-GB" defaultValue="23:50" />);
    await userEvent.click(screen.getByRole('button', { name: 'Choose time' }));
    expect(screen.getByRole('option', { name: '23:30' })).toHaveFocus();
  });

  it('disables the trigger when min is after max', () => {
    render(<TimePicker aria-label="Start" hourCycle={24} min="18:00" max="09:00" />);
    expect(screen.getByRole('button', { name: 'Choose time' })).toBeDisabled();
  });
});

describe('TimeField in forms', () => {
  it('returns to defaultValue when its form resets', async () => {
    render(
      <form>
        <TimeField aria-label="Start" hourCycle={24} defaultValue="09:30" />
        <button type="reset">Reset</button>
      </form>,
    );
    await userEvent.click(segment('Hour'));
    await userEvent.keyboard('14');
    expect(segment('Hour')).toHaveValue('14');
    await userEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(segment('Hour')).toHaveValue('09');
    expect(segment('Minute')).toHaveValue('30');
  });
});

const formOf = (el: Element) => el.closest('form') as HTMLFormElement;

describe('TimeField in a form', () => {
  it('leaves a disabled value out of the form data', () => {
    render(
      <form>
        <TimeField aria-label="Start" name="start" defaultValue="11:30" disabled />
      </form>,
    );
    expect([...new FormData(formOf(screen.getAllByRole('group')[0] as Element)).keys()]).toEqual(
      [],
    );
  });

  it('blocks submission while a required time is incomplete', async () => {
    render(
      <form>
        <TimeField aria-label="Start" name="start" hourCycle={24} required />
      </form>,
    );
    const hour = screen.getByRole('spinbutton', { name: 'Hour' });
    expect(formOf(hour).checkValidity()).toBe(false);
    await userEvent.type(hour, '1130');
    expect(formOf(hour).checkValidity()).toBe(true);
  });
});
