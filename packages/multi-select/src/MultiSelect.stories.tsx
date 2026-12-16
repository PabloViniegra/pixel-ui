import { Field } from '@pablo-v/field';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef, useState } from 'react';
import { expect, waitFor, within } from 'storybook/test';
import pkg from '../package.json' with { type: 'json' };
import { MultiSelect } from './MultiSelect.js';
import '@pablo-v/autocomplete/style.css';
import '@pablo-v/chip/style.css';
import '@pablo-v/field/style.css';
import '@pablo-v/input/style.css';
import '@pablo-v/pixel-icons/style.css';
import './multi-select.css';

const environments = [
  { value: 'production', label: 'Production' },
  { value: 'preview', label: 'Preview' },
  { value: 'development', label: 'Development' },
  { value: 'staging', label: 'Staging', description: 'Custom environment' },
  { value: 'qa', label: 'QA', description: 'Custom environment' },
  { value: 'legacy', label: 'Legacy', disabled: true },
];

// Stands in for a server search with latency.
function fetchMatches<T extends { label: string }>(list: readonly T[], text: string) {
  return new Promise<T[]>((resolve) =>
    setTimeout(
      () => resolve(list.filter((o) => o.label.toLowerCase().includes(text.toLowerCase()))),
      400,
    ),
  );
}

// Re-runs the search on every keystroke and drops answers that arrive after a newer request.
function useSearch<T extends { label: string }>(list: readonly T[]) {
  const [results, setResults] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const latest = useRef(0);
  const search = (text: string) => {
    const id = ++latest.current;
    if (!text.trim()) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    fetchMatches(list, text).then((found) => {
      if (id !== latest.current) return;
      setResults(found);
      setLoading(false);
    });
  };
  return { results, loading, search };
}

const meta = {
  title: 'Forms/MultiSelect',
  component: MultiSelect,
  tags: ['autodocs'],
  parameters: { pixelui: { name: pkg.name, version: pkg.version } },
  args: { options: environments, placeholder: 'Select environments' },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
  render: (args) => (
    <div style={{ width: 'min(340px, calc(100vw - 32px))' }}>
      <Field label="Environments" description="The variable is exposed in each one.">
        <MultiSelect {...args} />
      </Field>
    </div>
  ),
} satisfies Meta<typeof MultiSelect>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithValues: Story = { args: { defaultValue: ['production', 'preview'] } };

export const Wrapping: Story = {
  args: { defaultValue: ['production', 'preview', 'development', 'staging', 'qa'] },
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: ['production'] },
  // WCAG 1.4.3 exempts inactive components from contrast, but axe cannot tell this one is disabled.
  parameters: { a11y: { config: { rules: [{ id: 'color-contrast', enabled: false }] } } },
};

/** Keyboard only: Tab reaches the trigger and {ArrowDown} opens it. Left open so the open state is audited. */
export const KeyboardOpen: Story = {
  tags: ['!autodocs'],
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole('combobox', { name: 'Environments' });
    for (let i = 0; i < 12 && document.activeElement !== trigger; i++) await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await waitFor(() => expect(page.getByRole('listbox')).toBeVisible());
  },
};

function AsyncEnvironments() {
  const { results, loading, search } = useSearch(environments);
  return (
    <div style={{ width: 'min(340px, calc(100vw - 32px))' }}>
      <Field label="Environments" description="Results come from the server as you type.">
        <MultiSelect
          options={results}
          filter={() => true}
          onInputChange={search}
          loading={loading}
          loadingMessage="Searching…"
          emptyMessage="Type to search environments"
          placeholder="Search environments"
        />
      </Field>
    </div>
  );
}

/** Server search: picked chips keep their labels when later results drop them. */
export const AsyncSearch: Story = {
  render: () => <AsyncEnvironments />,
  play: async ({ canvasElement, userEvent }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.type(canvas.getByRole('combobox'), 'prod');
    await userEvent.click(
      await body.findByRole('option', { name: /Production/ }, { timeout: 2000 }),
    );
    await userEvent.type(canvas.getByRole('combobox'), 'stag');
    await userEvent.click(await body.findByRole('option', { name: /Staging/ }, { timeout: 2000 }));
    await expect(canvas.getByRole('button', { name: 'Remove Production' })).toBeVisible();
  },
};
