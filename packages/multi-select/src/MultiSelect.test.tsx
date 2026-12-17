import { Field } from '@pablo-v/field';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { MultiSelect } from './MultiSelect.js';

const options = ['Production', 'Preview', 'Development'];

function setup(defaultValue: string[] = []) {
  const onChange = vi.fn();
  render(
    <form aria-label="env">
      <Field label="Environments">
        <MultiSelect
          options={options}
          defaultValue={defaultValue}
          onValueChange={onChange}
          name="env"
        />
      </Field>
    </form>,
  );
  return { input: screen.getByRole('combobox', { name: 'Environments' }), onChange };
}

const submitted = () =>
  new FormData(screen.getByRole('form', { name: 'env' }) as HTMLFormElement).getAll('env');

describe('MultiSelect', () => {
  it('toggles several options and keeps the list open', async () => {
    const { input, onChange } = setup();
    await userEvent.click(input);
    await userEvent.keyboard('{ArrowDown}');
    const listbox = screen.getByRole('listbox', { name: 'Environments' });
    expect(listbox).toHaveAttribute('aria-multiselectable', 'true');

    await userEvent.keyboard('{Enter}{ArrowDown}{Enter}');
    expect(onChange).toHaveBeenLastCalledWith(
      ['Production', 'Preview'],
      [
        { value: 'Production', label: 'Production' },
        { value: 'Preview', label: 'Preview' },
      ],
    );
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(submitted()).toEqual(['Production', 'Preview']);

    await userEvent.click(screen.getByRole('option', { name: 'Production' }));
    expect(onChange).toHaveBeenLastCalledWith(
      ['Preview'],
      [{ value: 'Preview', label: 'Preview' }],
    );
  });

  it('filters by typing and clears the query after choosing', async () => {
    const { input } = setup();
    await userEvent.type(input, 'dev');
    expect(screen.getAllByRole('option')).toHaveLength(1);
    await userEvent.keyboard('{Enter}');
    expect(input).toHaveValue('');
    expect(screen.getByRole('button', { name: 'Remove Development' })).toBeInTheDocument();
  });

  it('keeps the chosen option active with a custom filter', async () => {
    const startsWith = (o: { label: string }, q: string) =>
      o.label !== 'Production' && o.label.toLowerCase().startsWith(q.toLowerCase());
    render(<MultiSelect aria-label="Env" options={options} filter={startsWith} />);
    const input = screen.getByRole('combobox', { name: 'Env' });
    await userEvent.type(input, 'dev{Enter}');
    expect(input.getAttribute('aria-activedescendant')).toBe(
      screen.getByRole('option', { name: 'Development' }).id,
    );
  });

  it('keeps chips but blocks changes when read-only', async () => {
    render(<MultiSelect aria-label="Env" options={options} defaultValue={['Preview']} readOnly />);
    expect(screen.getByText('Preview')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Remove Preview' })).not.toBeInTheDocument();
    screen.getByRole('combobox', { name: 'Env' }).focus();
    await userEvent.keyboard('{ArrowDown}{Backspace}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(screen.getByText('Preview')).toBeInTheDocument();
  });

  it('removes values with the chip button and with Backspace', async () => {
    const { input } = setup(['Production', 'Preview']);
    await userEvent.click(screen.getByRole('button', { name: 'Remove Production' }));
    expect(submitted()).toEqual(['Preview']);
    expect(input).toHaveFocus();
    await userEvent.keyboard('{Backspace}');
    expect(submitted()).toEqual([]);
  });

  it('announces the value a chip button removes', async () => {
    setup(['Production', 'Preview']);
    await userEvent.click(screen.getByRole('button', { name: 'Remove Production' }));
    expect(screen.getByText('Production removed')).toHaveAttribute('role', 'status');
  });

  it('only fails native required validation while nothing is selected', async () => {
    render(
      <Field label="Environments" required>
        <MultiSelect options={options} />
      </Field>,
    );
    const input = screen.getByRole('combobox', { name: 'Environments' }) as HTMLInputElement;
    expect(input).toHaveAttribute('aria-required', 'true');
    expect(input.validity.valueMissing).toBe(true);
    await userEvent.click(input);
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(input.validity.valueMissing).toBe(false);
  });

  it('shows a checkbox on every row, checked for selected options', async () => {
    const { input } = setup(['Preview']);
    await userEvent.click(input);
    await userEvent.keyboard('{ArrowDown}');
    const boxes = screen.getAllByRole('option').map((o) => o.querySelector('.pxl-listbox__box'));
    expect(boxes.every(Boolean)).toBe(true);
    const checked = screen
      .getAllByRole('option')
      .filter((o) => o.querySelector('.pxl-listbox__box svg'));
    expect(checked.map((o) => o.textContent)).toEqual(['Preview']);
  });

  it('announces the value Backspace removes', async () => {
    const { input } = setup(['Production', 'Preview']);
    await userEvent.click(input);
    await userEvent.keyboard('{Backspace}');
    const status = screen.getByText('Preview removed');
    expect(status).toHaveAttribute('role', 'status');

    await userEvent.keyboard('{ArrowDown}');
    await userEvent.click(screen.getByRole('option', { name: 'Preview' }));
    const before = status.textContent;
    await userEvent.keyboard('{Backspace}');
    expect(status.textContent).not.toBe(before);
    expect(status).toHaveTextContent('Preview removed');
  });
});

describe('MultiSelect in forms', () => {
  it('returns to defaultValue when its form resets', async () => {
    render(
      <form aria-label="Filters">
        <MultiSelect
          aria-label="Regions"
          name="region"
          options={options}
          defaultValue={['Production']}
        />
        <button type="reset">Reset</button>
      </form>,
    );
    const form = screen.getByRole('form') as HTMLFormElement;
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.click(screen.getByRole('option', { name: 'Preview' }));
    expect(new FormData(form).getAll('region')).toEqual(['Production', 'Preview']);
    await userEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(new FormData(form).getAll('region')).toEqual(['Production']);
  });
});

const CITIES = [
  { value: 'fra1', label: 'Frankfurt' },
  { value: 'gru1', label: 'São Paulo' },
  { value: 'sfo1', label: 'San Francisco' },
];

// Stands in for a server search: only the matches come back as options.
const search = (text: string) =>
  CITIES.filter((c) => c.label.toLowerCase().includes(text.toLowerCase()));

function AsyncCities({ onValueChange }: { onValueChange: (v: string[]) => void }) {
  const [results, setResults] = useState(CITIES);
  return (
    <MultiSelect
      aria-label="Cities"
      options={results}
      filter={() => true}
      onInputChange={(text) => setResults(search(text))}
      onValueChange={onValueChange}
    />
  );
}

describe('MultiSelect with async options', () => {
  it('keeps chips for picks the new results no longer include', async () => {
    const onValueChange = vi.fn();
    render(<AsyncCities onValueChange={onValueChange} />);
    const input = screen.getByRole('combobox', { name: 'Cities' });
    await userEvent.type(input, 'fra');
    await userEvent.click(screen.getByRole('option', { name: 'Frankfurt' }));
    await userEvent.type(input, 'são');
    await userEvent.click(screen.getByRole('option', { name: 'São Paulo' }));

    expect(onValueChange).toHaveBeenLastCalledWith(['fra1', 'gru1'], [CITIES[0], CITIES[1]]);
    expect(screen.getByRole('button', { name: 'Remove Frankfurt' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Remove São Paulo' })).toBeInTheDocument();
  });

  it('shows the loading message instead of the empty one while fetching', async () => {
    render(<MultiSelect aria-label="Tags" options={[]} loading loadingMessage="Searching…" />);
    await userEvent.type(screen.getByRole('combobox', { name: 'Tags' }), 'fr');
    expect(screen.getAllByText('Searching…').length).toBeGreaterThan(0);
    expect(screen.queryByText('No results')).not.toBeInTheDocument();
  });
});

const formOf = (el: Element) => el.closest('form') as HTMLFormElement;

describe('MultiSelect in a form', () => {
  it('leaves disabled values out of the form data', () => {
    render(
      <form>
        <MultiSelect aria-label="Tags" name="tags" options={['a']} defaultValue={['a']} disabled />
      </form>,
    );
    expect([...new FormData(formOf(screen.getByRole('combobox'))).keys()]).toEqual([]);
  });

  it('does not let typed text without a pick satisfy required', async () => {
    render(
      <form>
        <MultiSelect aria-label="Tags" name="tags" options={['Madrid']} required />
      </form>,
    );
    const input = screen.getByRole('combobox');
    await userEvent.type(input, 'zzz');
    expect(formOf(input).checkValidity()).toBe(false);
  });

  it('keeps the chip of a value given before its option loads', () => {
    const view = (options: { value: string; label: string }[]) => (
      <MultiSelect aria-label="Cities" value={['1']} options={options} />
    );
    const { rerender } = render(view([]));
    rerender(view([{ value: '1', label: 'Madrid' }]));
    rerender(view([]));
    expect(screen.getByText('Madrid')).toBeInTheDocument();
  });
});
