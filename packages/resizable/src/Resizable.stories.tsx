import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import pkg from '../package.json' with { type: 'json' };
import { ResizablePanel, ResizablePanels } from './Resizable.js';
import './resizable.css';

const Pane = ({ title, children }: { title: string; children: ReactNode }) => (
  <section
    aria-label={title}
    style={{
      display: 'grid',
      alignContent: 'start',
      gap: 8,
      height: '100%',
      padding: 16,
      boxSizing: 'border-box',
      fontFamily: 'var(--pxl-font-sans)',
      fontSize: 'var(--pxl-text-sm)',
      lineHeight: 1.6,
    }}
  >
    <strong style={{ fontWeight: 600 }}>{title}</strong>
    <div style={{ color: 'var(--pxl-fg-muted)' }}>{children}</div>
  </section>
);

const mono = {
  margin: 0,
  fontFamily: 'var(--pxl-font-mono)',
  whiteSpace: 'pre-wrap',
} as const;

const files = (
  <Pane title="Files">
    <div>Button.tsx</div>
    <div>button.css</div>
    <div>index.ts</div>
  </Pane>
);

const editor = (
  <Pane title="Button.tsx">
    <pre style={mono}>{`export function Save() {\n  return <Button>Save</Button>;\n}`}</pre>
  </Pane>
);

const frame = {
  boxSizing: 'border-box',
  width: 640,
  maxWidth: '100%',
  height: 320,
  border: '1px solid var(--pxl-border)',
  borderRadius: 'var(--pxl-radius-lg)',
  overflow: 'hidden',
} as const;

const meta = {
  title: 'Layout/ResizablePanels',
  component: ResizablePanels,
  tags: ['autodocs'],
  parameters: { pixelui: { name: pkg.name, version: pkg.version } },
  argTypes: {
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    onLayout: { control: false },
  },
} satisfies Meta<typeof ResizablePanels>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div style={frame}>
      <ResizablePanels {...args}>
        <ResizablePanel defaultSize={25} minSize={15}>
          {files}
        </ResizablePanel>
        <ResizablePanel minSize={30}>{editor}</ResizablePanel>
      </ResizablePanels>
    </div>
  ),
};

export const Nested: Story = {
  render: (args) => (
    <div style={frame}>
      <ResizablePanels {...args}>
        <ResizablePanel defaultSize={30}>{files}</ResizablePanel>
        <ResizablePanel>
          <ResizablePanels orientation="vertical">
            <ResizablePanel defaultSize={65}>{editor}</ResizablePanel>
            <ResizablePanel>
              <Pane title="Terminal">
                <pre style={mono}>{'$ pnpm test\n24 passed in 1.8s'}</pre>
              </Pane>
            </ResizablePanel>
          </ResizablePanels>
        </ResizablePanel>
      </ResizablePanels>
    </div>
  ),
};

const storageKey = 'pxl-story-resizable';

export const Persisted: Story = {
  render: (args) => {
    // Read once, before the first render, so the saved split never flashes the default one.
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null') as number[] | null;
    return (
      <div style={frame}>
        <ResizablePanels
          {...args}
          onLayout={(sizes) => localStorage.setItem(storageKey, JSON.stringify(sizes))}
        >
          <ResizablePanel defaultSize={saved?.[0] ?? 25} minSize={15}>
            {files}
          </ResizablePanel>
          <ResizablePanel defaultSize={saved?.[1]} minSize={30}>
            <Pane title="Saved split">Drag the handle and reload: the split is kept.</Pane>
          </ResizablePanel>
        </ResizablePanels>
      </div>
    );
  },
};
