import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { describe, expect, it } from 'vitest';
import {
  type Catalog,
  findComponent,
  findPattern,
  renderComponent,
  renderList,
  renderPattern,
} from './catalog.js';
import { createServer } from './server.js';

const catalog: Catalog = {
  components: [
    {
      id: 'dialog',
      title: 'Dialog',
      category: 'Overlays',
      package: '@pablo-v/dialog',
      version: '1.2.0',
      description: 'Modal dialog',
      exports: ['Dialog', 'DialogClose'],
      styles: ['@pablo-v/pixel-icons/style.css', '@pablo-v/dialog/style.css'],
      usage: 'Use for a short, focused task.',
      api: 'export declare function Dialog(): void;',
      examples: '<Dialog title="Hi" />',
      storybook: 'https://example.test/dialog',
    },
    {
      id: 'date-picker',
      title: 'DatePicker',
      category: 'Forms',
      package: '@pablo-v/date-picker',
      version: '0.1.0',
      description: 'Date field with a calendar',
      exports: ['DatePicker'],
      styles: ['@pablo-v/date-picker/style.css'],
      usage: '',
      api: '',
      examples: '',
      storybook: null,
    },
  ],
  patterns: [
    {
      id: 'login-2fa',
      title: 'Login with two-factor code',
      summary: 'Two-step sign-in.',
      components: ['dialog', 'pin-input'],
      notes: '- Clear the code after a wrong attempt.',
      code: 'export function Login() {}',
    },
  ],
  guides: { setup: '', design: '', tokens: '', 'react-hook-form': '', 'tanstack-table': '' },
};

describe('findComponent', () => {
  it.each([
    ['date-picker', 'date-picker'],
    ['DatePicker', 'date-picker'],
    ['Date Picker', 'date-picker'],
    ['@pablo-v/dialog', 'dialog'],
    ['DialogClose', 'dialog'],
  ])('resolves %s', (name, id) => {
    expect(findComponent(catalog, name)?.id).toBe(id);
  });

  it('returns undefined for an unknown name', () => {
    expect(findComponent(catalog, 'carousel')).toBeUndefined();
  });
});

describe('renderList', () => {
  it('groups components by category', () => {
    const list = renderList(catalog);
    expect(list).toContain('## Overlays\n- dialog (Dialog, DialogClose): Modal dialog');
    expect(list).toContain('## Forms');
  });

  it('filters by category regardless of case', () => {
    const list = renderList(catalog, 'forms');
    expect(list).toContain('date-picker');
    expect(list).not.toContain('dialog');
  });

  it('names the valid categories when the filter matches nothing', () => {
    expect(renderList(catalog, 'Charts')).toBe(
      'No category "Charts". Categories: Overlays, Forms.',
    );
  });
});

describe('renderComponent', () => {
  it('shows the imports an app needs', () => {
    const [dialog] = catalog.components;
    if (!dialog) throw new Error('fixture is empty');
    const doc = renderComponent(dialog);
    expect(doc).toContain("import '@pablo-v/dialog/style.css';");
    expect(doc).toContain("import '@pablo-v/pixel-icons/style.css';");
    expect(doc).toContain(
      "import '@pablo-v/pixel-icons/style.css';\nimport '@pablo-v/dialog/style.css';",
    );
    expect(doc).toContain("import { Dialog, DialogClose } from '@pablo-v/dialog';");
  });

  it('installs every package whose stylesheet it imports', () => {
    const [dialog] = catalog.components;
    if (!dialog) throw new Error('fixture is empty');
    expect(renderComponent(dialog)).toContain(
      'pnpm add @pablo-v/dialog @pablo-v/pixel-icons @pablo-v/tokens',
    );
  });

  it('puts the usage guidance before the API and omits the heading without one', () => {
    const [dialog, datePicker] = catalog.components;
    if (!dialog || !datePicker) throw new Error('fixture is incomplete');
    const doc = renderComponent(dialog);
    expect(doc.indexOf('Use for a short, focused task.')).toBeLessThan(doc.indexOf('## API'));
    expect(renderComponent(datePicker)).not.toContain('## When and how to use it');
  });
});

describe('patterns', () => {
  it.each(['login-2fa', 'Login with two-factor code'])('finds %s', (name) => {
    expect(findPattern(catalog, name)?.id).toBe('login-2fa');
  });

  it('renders the components, notes and code', () => {
    const [pattern] = catalog.patterns;
    if (!pattern) throw new Error('fixture is empty');
    const doc = renderPattern(pattern);
    expect(doc).toContain('Components: dialog, pin-input.');
    expect(doc).toContain('## Notes\n- Clear the code after a wrong attempt.');
    expect(doc).toContain('```tsx\nexport function Login() {}\n```');
  });
});

describe('pattern tools', () => {
  async function connect() {
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    await createServer(catalog, '0.0.0').connect(serverTransport);
    const client = new Client({ name: 'test', version: '0.0.0' });
    await client.connect(clientTransport);
    return client;
  }
  const textOf = (result: Awaited<ReturnType<Client['callTool']>>) =>
    (result.content as { text: string }[])[0]?.text;

  it('list_patterns lists every pattern with its components', async () => {
    const client = await connect();
    const result = await client.callTool({ name: 'list_patterns', arguments: {} });
    expect(textOf(result)).toContain(
      '- login-2fa: Login with two-factor code. Two-step sign-in. Uses: dialog, pin-input.',
    );
  });

  it('get_pattern returns the recipe by title', async () => {
    const client = await connect();
    const result = await client.callTool({
      name: 'get_pattern',
      arguments: { name: 'Login with two-factor code' },
    });
    expect(result.isError).toBeFalsy();
    expect(textOf(result)).toContain('export function Login() {}');
  });

  it('get_pattern reports an unknown id with the available ones', async () => {
    const client = await connect();
    const result = await client.callTool({ name: 'get_pattern', arguments: { name: 'checkout' } });
    expect(result.isError).toBe(true);
    expect(textOf(result)).toContain('login-2fa');
  });
});
