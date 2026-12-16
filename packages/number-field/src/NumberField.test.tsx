import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { NumberField } from './NumberField.js';

describe('NumberField', () => {
  it.each([
    { min: 0, max: 0.5, text: '1', expected: '0.5' },
    { min: 0.5, max: 2, text: '0', expected: '0.5' },
  ])(
    'preserves fractional bounds after rounding: $min to $max',
    async ({ min, max, text, expected }) => {
      const onChange = vi.fn();
      render(<NumberField min={min} max={max} onValueChange={onChange} />);
      await userEvent.type(screen.getByRole('spinbutton'), `${text}{Enter}`);
      expect(screen.getByRole('spinbutton')).toHaveValue(expected);
      expect(onChange).toHaveBeenLastCalledWith(Number(expected));
    },
  );

  it('steps with the buttons and clamps to the bounds', async () => {
    const onChange = vi.fn();
    render(
      <NumberField aria-label="Replicas" defaultValue={9} max={10} onValueChange={onChange} />,
    );
    const input = screen.getByRole('spinbutton', { name: 'Replicas' });
    const increase = screen.getByRole('button', { name: 'Increase' });

    await userEvent.click(increase);
    expect(input).toHaveValue('10');
    expect(input).toHaveAttribute('aria-valuenow', '10');
    expect(increase).toBeDisabled();
    expect(onChange).toHaveBeenLastCalledWith(10);

    await userEvent.click(screen.getByRole('button', { name: 'Decrease' }));
    expect(input).toHaveValue('9');
  });

  it('keeps focus in the input when a step button reaches a bound', async () => {
    render(<NumberField aria-label="Replicas" defaultValue={9} max={10} />);
    const input = screen.getByRole('spinbutton');
    await userEvent.click(input);
    const increase = screen.getByRole('button', { name: 'Increase' });
    await userEvent.click(increase);
    expect(increase).toBeDisabled();
    expect(input).toHaveFocus();
  });

  it('steps with the keyboard, without float drift', async () => {
    render(<NumberField aria-label="Opacity" defaultValue={0.1} min={0} max={1} step={0.1} />);
    const input = screen.getByRole('spinbutton');
    await userEvent.click(input);
    await userEvent.keyboard('{ArrowUp}{ArrowUp}');
    expect(input).toHaveValue('0.3');
    await userEvent.keyboard('{End}');
    expect(input).toHaveValue('1');
    await userEvent.keyboard('{Home}{PageUp}');
    expect(input).toHaveValue('1');
  });

  it('commits typed text on blur, clamping and rejecting garbage', async () => {
    const onChange = vi.fn();
    render(
      <NumberField aria-label="Port" defaultValue={80} max={65535} onValueChange={onChange} />,
    );
    const input = screen.getByRole('spinbutton');

    await userEvent.clear(input);
    await userEvent.type(input, '99999');
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.tab();
    expect(input).toHaveValue('65535');
    expect(onChange).toHaveBeenLastCalledWith(65535);

    await userEvent.clear(input);
    await userEvent.type(input, 'abc{Enter}');
    expect(input).toHaveValue('65535');

    await userEvent.clear(input);
    await userEvent.tab();
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it('names the stepper buttons with incrementLabel and decrementLabel', () => {
    render(
      <NumberField aria-label="Réplicas" incrementLabel="Aumentar" decrementLabel="Reducir" />,
    );
    expect(screen.getByRole('button', { name: 'Aumentar' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reducir' })).toBeInTheDocument();
  });
});

describe('NumberField in forms', () => {
  it('drops a draft and returns to defaultValue when its form resets', async () => {
    const onChange = vi.fn();
    render(
      <form>
        <NumberField aria-label="Seats" defaultValue={3} onValueChange={onChange} />
        <button type="reset">Reset</button>
      </form>,
    );
    const input = screen.getByRole('spinbutton');
    await userEvent.clear(input);
    await userEvent.type(input, '12{Enter}');
    await userEvent.type(input, '9');
    await userEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(input).toHaveValue('3');
    expect(onChange).toHaveBeenLastCalledWith(3);
  });
});

describe('NumberField precision and locales', () => {
  it('keeps exponent notation and rejects text mixed into an unformatted number', async () => {
    const onValueChange = vi.fn();
    render(<NumberField aria-label="Amount" onValueChange={onValueChange} />);
    const input = screen.getByRole('spinbutton');
    await userEvent.type(input, '1e3{Enter}');
    expect(onValueChange.mock.calls).toEqual([[1000]]);
    await userEvent.clear(input);
    await userEvent.type(input, '12abc34{Enter}');
    expect(onValueChange.mock.calls).toEqual([[1000]]);
    expect(input).toHaveValue('1000');
  });

  it('accepts the digits and separators it displays in Arabic', async () => {
    const onValueChange = vi.fn();
    const locale = 'ar-EG';
    const text = new Intl.NumberFormat(locale).format(1234.5);
    render(
      <NumberField aria-label="Amount" locale={locale} step={0.1} onValueChange={onValueChange} />,
    );
    const input = screen.getByRole('spinbutton');
    await userEvent.type(input, `${text}{Enter}`);
    expect(onValueChange.mock.lastCall).toEqual([1234.5]);
    expect(input).toHaveValue(text);
  });

  it('converts an entered percentage to its fractional value', async () => {
    const onValueChange = vi.fn();
    render(
      <NumberField
        aria-label="Share"
        locale="en-US"
        step={0.01}
        formatOptions={{ style: 'percent' }}
        onValueChange={onValueChange}
      />,
    );
    const input = screen.getByRole('spinbutton');
    await userEvent.type(input, '25%{Enter}');
    expect(onValueChange.mock.lastCall).toEqual([0.25]);
    expect(input).toHaveValue('25%');
  });

  it('rounds typed decimals to the step without float errors', async () => {
    const onChange = vi.fn();
    render(<NumberField aria-label="Ratio" step={0.1} onValueChange={onChange} />);
    await userEvent.type(screen.getByRole('spinbutton'), '2.55{Enter}');
    expect(onChange).toHaveBeenLastCalledWith(2.6);
  });

  it('steps by tiny increments written in exponent notation', async () => {
    render(<NumberField aria-label="Rate" step={1e-7} defaultValue={0} />);
    await userEvent.type(screen.getByRole('spinbutton'), '{ArrowUp}{ArrowUp}{ArrowUp}');
    expect(screen.getByRole('spinbutton')).toHaveAttribute('aria-valuenow', '3e-7');
  });

  it.each([
    { locale: 'de-DE', text: '1.234,5', shown: '1.234,5' },
    { locale: 'en-US', text: '1,234.5', shown: '1,234.5' },
  ])('reads and shows $locale separators', async ({ locale, text, shown }) => {
    const onChange = vi.fn();
    render(<NumberField aria-label="Amount" step={0.1} locale={locale} onValueChange={onChange} />);
    const input = screen.getByRole('spinbutton');
    await userEvent.type(input, `${text}{Enter}`);
    expect(onChange).toHaveBeenLastCalledWith(1234.5);
    expect(input).toHaveValue(shown);
    expect(input).toHaveAttribute('aria-valuetext', shown);
  });

  it('accepts typed text without the currency symbol', async () => {
    const onChange = vi.fn();
    render(
      <NumberField
        aria-label="Price"
        step={0.01}
        locale="en-US"
        formatOptions={{ style: 'currency', currency: 'USD' }}
        onValueChange={onChange}
      />,
    );
    const input = screen.getByRole('spinbutton');
    await userEvent.type(input, '12.5{Enter}');
    expect(onChange).toHaveBeenLastCalledWith(12.5);
    expect(input).toHaveValue('$12.50');
    await userEvent.type(input, '{ArrowUp}');
    expect(input).toHaveValue('$12.51');
  });

  it('keeps the last value when the text is unreadable', async () => {
    render(<NumberField aria-label="Amount" defaultValue={4} locale="en-US" />);
    const input = screen.getByRole('spinbutton');
    await userEvent.clear(input);
    await userEvent.type(input, 'abc{Enter}');
    expect(input).toHaveValue('4');
  });
});
