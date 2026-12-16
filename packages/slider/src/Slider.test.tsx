import { Field } from '@pablo-v/field';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Slider } from './Slider.js';

function ResettableSlider() {
  const [reset, setReset] = useState(false);
  return (
    <form onReset={() => setReset(true)}>
      <Slider aria-label={reset ? 'Reset volume' : 'Volume'} defaultValue={20} ref={() => {}} />
      <button type="reset">Reset</button>
    </form>
  );
}

describe('Slider', () => {
  it('lights cells up to the value and reports changes', () => {
    const onValueChange = vi.fn();
    const { container } = render(
      <Slider aria-label="Volume" defaultValue={50} segments={10} onValueChange={onValueChange} />,
    );
    expect(container.querySelectorAll('[data-lit]')).toHaveLength(5);

    fireEvent.change(screen.getByRole('slider', { name: 'Volume' }), { target: { value: '80' } });
    expect(onValueChange).toHaveBeenCalledWith(80);
    expect(container.querySelectorAll('[data-lit]')).toHaveLength(8);
  });

  it('exposes formatted text to assistive tech', () => {
    render(
      <Slider
        aria-label="Opacity"
        defaultValue={0.4}
        max={1}
        step={0.1}
        format={(v) => `${Math.round(v * 100)}%`}
      />,
    );
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuetext', '40%');
  });
});

describe('Slider in forms', () => {
  it('shows the Field error and resets to defaultValue', async () => {
    render(
      <form>
        <Field label="Volume" error="Too loud">
          <Slider defaultValue={20} />
        </Field>
        <button type="reset">Reset</button>
      </form>,
    );
    const slider = screen.getByRole('slider', { name: 'Volume' });
    expect(slider).toBeInvalid();
    fireEvent.change(slider, { target: { value: '80' } });
    expect(slider).toHaveValue('80');
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    await waitFor(() => expect(slider).toHaveValue('20'));
  });

  it('resets even when a form handler rerenders the slider with a new ref', async () => {
    render(<ResettableSlider />);
    fireEvent.change(screen.getByRole('slider'), { target: { value: '80' } });
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    await waitFor(() =>
      expect(screen.getByRole('slider', { name: 'Reset volume' })).toHaveValue('20'),
    );
  });
});
