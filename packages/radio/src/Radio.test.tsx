import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Radio, RadioGroup } from './Radio.js';

describe('RadioGroup', () => {
  it('selects one option at a time and reports the value', async () => {
    const onValueChange = vi.fn();
    render(
      <RadioGroup label="Runtime" defaultValue="node" onValueChange={onValueChange}>
        <Radio value="node" label="Node.js" />
        <Radio value="edge" label="Edge" />
      </RadioGroup>,
    );
    expect(screen.getByRole('group', { name: 'Runtime' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Node.js' })).toBeChecked();
    await userEvent.click(screen.getByRole('radio', { name: 'Edge' }));
    expect(screen.getByRole('radio', { name: 'Edge' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Node.js' })).not.toBeChecked();
    expect(onValueChange).toHaveBeenCalledWith('edge');
  });

  it('keeps its description alongside a passed aria-describedby', () => {
    render(
      <>
        <p id="hint">Billed monthly</p>
        <RadioGroup label="Plan">
          <Radio value="pro" label="Pro" description="For teams" aria-describedby="hint" />
        </RadioGroup>
      </>,
    );
    expect(screen.getByRole('radio', { name: 'Pro' })).toHaveAccessibleDescription(
      'For teams Billed monthly',
    );
  });

  it('disables every radio and describes the group with its error', () => {
    render(
      <RadioGroup label="Plan" error="Pick a plan" disabled>
        <Radio value="hobby" label="Hobby" />
      </RadioGroup>,
    );
    expect(screen.getByRole('group')).toHaveAccessibleDescription('Pick a plan');
    expect(screen.getByRole('radio', { name: 'Hobby' })).toBeDisabled();
  });

  it('shows the warning icon only with an error and keeps rich messages in one element', () => {
    const group = (error?: ReactNode) => (
      <RadioGroup label="Plan" description="Billed monthly" error={error}>
        <Radio value="hobby" label="Hobby" />
      </RadioGroup>
    );
    const { container, rerender } = render(
      group(
        <>
          Read the <a href="#terms">terms</a> first
        </>,
      ),
    );
    const message = () => container.querySelector('.pxl-radio-group__message');
    expect(message()?.querySelector('svg')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'terms' }).parentElement).toHaveTextContent(
      'Read the terms first',
    );
    expect(screen.getByRole('link', { name: 'terms' }).parentElement).not.toBe(message());

    for (const empty of ['', false, undefined]) {
      rerender(group(empty));
      expect(message()).toHaveTextContent('Billed monthly');
      expect(message()?.querySelector('svg')).toBeNull();
      expect(screen.getByRole('radio')).not.toHaveAttribute('aria-invalid');
    }
  });
});

describe('RadioGroup in forms', () => {
  it('returns to defaultValue when its form resets', async () => {
    render(
      <form>
        <RadioGroup label="Plan" defaultValue="free">
          <Radio value="free" label="Free" />
          <Radio value="pro" label="Pro" />
        </RadioGroup>
        <button type="reset">Reset</button>
      </form>,
    );
    await userEvent.click(screen.getByRole('radio', { name: 'Pro' }));
    await userEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByRole('radio', { name: 'Free' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Pro' })).not.toBeChecked();
  });
});
