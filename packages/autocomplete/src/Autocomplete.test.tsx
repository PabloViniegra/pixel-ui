import { Field } from '@pablo-v/field';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Autocomplete } from './Autocomplete.js';
import { splitMatch } from './Listbox.js';

const options = [
  { value: 'fra1', label: 'Frankfurt' },
  { value: 'gru1', label: 'São Paulo' },
  { value: 'syd1', label: 'Sydney', disabled: true },
  { value: 'sfo1', label: 'San Francisco' },
];

function setup(onChange = vi.fn()) {
  render(
    <Field label="Region">
      <Autocomplete options={options} onValueChange={onChange} />
    </Field>,
  );
  return { input: screen.getByRole('combobox', { name: 'Region' }), onChange };
}

describe('Autocomplete', () => {
  it('still calls the deprecated onChange', async () => {
    const onChange = vi.fn();
    render(<Autocomplete aria-label="Region" options={options} onChange={onChange} />);
    await userEvent.click(screen.getByRole('combobox', { name: 'Region' }));
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.click(screen.getByRole('option', { name: 'Frankfurt' }));
    expect(onChange).toHaveBeenLastCalledWith('fra1', options[0]);
  });

  it('filters ignoring accents and selects with the keyboard', async () => {
    const { input, onChange } = setup();
    await userEvent.type(input, 'sa');
    const listbox = screen.getByRole('listbox', { name: 'Region' });
    expect(listbox).toBeInTheDocument();
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual([
      'São Paulo',
      'San Francisco',
    ]);
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(onChange).toHaveBeenCalledWith('sfo1', { value: 'sfo1', label: 'San Francisco' });
    expect(input).toHaveValue('San Francisco');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('skips disabled options and restores the selected label on blur', async () => {
    const { input, onChange } = setup();
    await userEvent.click(input);
    await userEvent.keyboard('{ArrowDown}');
    expect(input).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    expect(input.getAttribute('aria-activedescendant')).toBe(
      screen.getByRole('option', { name: 'San Francisco' }).id,
    );
    await userEvent.click(screen.getByRole('option', { name: 'Frankfurt' }));
    expect(onChange).toHaveBeenLastCalledWith('fra1', options[0]);

    const statuses = screen.getAllByRole('status');
    expect(statuses.map((s) => s.textContent)).not.toContain('No results');
    await userEvent.clear(input);
    await userEvent.type(input, 'xyz');
    expect(statuses.map((s) => s.textContent)).toContain('No results');
    expect(input).not.toHaveAttribute('aria-controls');
    expect(input).toHaveAttribute('aria-expanded', 'false');
    await userEvent.tab();
    expect(input).toHaveValue('Frankfurt');
  });

  it('shows the label of a value or options set after mounting', async () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <Autocomplete aria-label="Region" options={[]} value="gru1" onValueChange={onChange} />,
    );
    const input = screen.getByRole('combobox', { name: 'Region' });
    rerender(
      <Autocomplete aria-label="Region" options={options} value="gru1" onValueChange={onChange} />,
    );
    expect(input).toHaveValue('São Paulo');
    rerender(
      <Autocomplete aria-label="Region" options={options} value="fra1" onValueChange={onChange} />,
    );
    expect(input).toHaveValue('Frankfurt');
    await userEvent.click(input);
    await userEvent.tab();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('does not open or change when read-only', async () => {
    const onChange = vi.fn();
    render(
      <Autocomplete
        aria-label="Region"
        options={options}
        defaultValue="fra1"
        readOnly
        onValueChange={onChange}
      />,
    );
    const input = screen.getByRole('combobox', { name: 'Region' });
    input.focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(input).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('clears the selection when the text is erased', async () => {
    const { input, onChange } = setup();
    await userEvent.type(input, 'fra{Enter}');
    await userEvent.clear(input);
    await userEvent.tab();
    expect(onChange).toHaveBeenLastCalledWith(null, null);
  });

  it('marks the matched part of each suggestion', async () => {
    const { input } = setup();
    await userEvent.type(input, 'sao');
    const option = screen.getByRole('option', { name: 'São Paulo' });
    expect(option.querySelector('mark')).toHaveTextContent(/^São$/);
  });
});

describe('splitMatch', () => {
  it('slices the original label around an accent-insensitive match', () => {
    expect(splitMatch('Café', 'E')).toEqual(['Caf', 'é', '']);
    expect(splitMatch('Cafe\u0301 bar', 'e')).toEqual(['Caf', 'e\u0301', ' bar']);
    expect(splitMatch('Ångström', 'angs')).toEqual(['', 'Ångs', 'tröm']);
  });

  it('returns null for an empty or missing query', () => {
    expect(splitMatch('Sydney', '  ')).toBeNull();
    expect(splitMatch('Sydney', 'xyz')).toBeNull();
  });
});

describe('Autocomplete in forms', () => {
  it('keeps the controlled selection empty when the form resets', async () => {
    const onInputChange = vi.fn();
    render(
      <form aria-label="Deploy">
        <Autocomplete
          aria-label="Region"
          name="region"
          options={options}
          value={null}
          defaultValue="fra1"
          onInputChange={onInputChange}
        />
      </form>,
    );
    const input = screen.getByRole('combobox');
    const form = screen.getByRole('form') as HTMLFormElement;
    fireEvent.change(input, { target: { value: 'San' } });
    expect(input).toHaveValue('San');
    fireEvent.reset(form);
    await waitFor(() => expect(onInputChange).toHaveBeenLastCalledWith(''));
    expect(input).toHaveValue('');
    expect(new FormData(form).get('region')).toBe('');
  });

  it('restores the default option and its label when its form resets', async () => {
    render(
      <form aria-label="Deploy">
        <Autocomplete aria-label="Region" name="region" options={options} defaultValue="fra1" />
        <button type="reset">Reset</button>
      </form>,
    );
    const form = screen.getByRole('form') as HTMLFormElement;
    const input = screen.getByRole('combobox');
    await userEvent.clear(input);
    await userEvent.type(input, 'San');
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(new FormData(form).get('region')).toBe('sfo1');
    await userEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(new FormData(form).get('region')).toBe('fra1');
    expect(input).toHaveValue('Frankfurt');
  });
});

const CITIES = [
  { value: 'fra1', label: 'Frankfurt' },
  { value: 'gru1', label: 'São Paulo' },
  { value: 'sfo1', label: 'San Francisco' },
];

// Stands in for a server search: only the matches come back, and nothing for blank text.
const search = (text: string) =>
  text ? CITIES.filter((c) => c.label.toLowerCase().includes(text.toLowerCase())) : [];

function AsyncCity({ onValueChange }: { onValueChange: (v: string | null, o: unknown) => void }) {
  const [results, setResults] = useState(CITIES);
  return (
    <Autocomplete
      aria-label="City"
      options={results}
      filter={() => true}
      onInputChange={(text) => setResults(search(text))}
      onValueChange={onValueChange}
    />
  );
}

describe('Autocomplete with async options', () => {
  it('keeps the chosen label when new results no longer include it', async () => {
    const onValueChange = vi.fn();
    render(<AsyncCity onValueChange={onValueChange} />);
    const input = screen.getByRole('combobox', { name: 'City' });
    await userEvent.type(input, 'fra');
    await userEvent.click(screen.getByRole('option', { name: 'Frankfurt' }));
    expect(onValueChange).toHaveBeenLastCalledWith('fra1', CITIES[0]);

    await userEvent.clear(input);
    await userEvent.type(input, 'san');
    await userEvent.tab();
    expect(input).toHaveValue('Frankfurt');
  });

  it('shows the loading message instead of the empty one while fetching', async () => {
    const { rerender } = render(
      <Autocomplete aria-label="City" options={[]} loading loadingMessage="Searching…" />,
    );
    const input = screen.getByRole('combobox', { name: 'City' });
    await userEvent.type(input, 'fr');
    expect(screen.getByRole('status')).toHaveTextContent('Searching…');
    rerender(<Autocomplete aria-label="City" options={[]} loadingMessage="Searching…" />);
    expect(screen.getByRole('status')).toHaveTextContent('No results');
  });
});

const formOf = (el: Element) => el.closest('form') as HTMLFormElement;

describe('Autocomplete in a form', () => {
  it('leaves a disabled value out of the form data', () => {
    render(
      <form>
        <Autocomplete aria-label="City" name="city" options={['a']} defaultValue="a" disabled />
      </form>,
    );
    expect([...new FormData(formOf(screen.getByRole('combobox'))).keys()]).toEqual([]);
  });

  it('does not let typed text without a pick satisfy required', async () => {
    render(
      <form>
        <Autocomplete aria-label="City" name="city" options={['Madrid']} required />
      </form>,
    );
    const input = screen.getByRole<HTMLInputElement>('combobox');
    await userEvent.type(input, 'zzz');
    expect(formOf(input).checkValidity()).toBe(false);
    expect(input.validationMessage).toBe('Select an option from the list.');
  });

  it('keeps the label of a value given before its option loads', () => {
    const view = (options: string[]) => (
      <Autocomplete aria-label="City" value="Madrid" options={options} />
    );
    const { rerender } = render(view([]));
    rerender(view(['Madrid']));
    rerender(view([]));
    expect(screen.getByRole('combobox')).toHaveValue('Madrid');
  });
});
