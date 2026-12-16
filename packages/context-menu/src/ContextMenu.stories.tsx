import { MenuGroup, MenuItem, MenuSeparator } from '@pablo-v/menu';
import { CopyIcon, DownloadIcon, ShareIcon, TrashIcon } from '@pablo-v/pixel-icons';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor, within } from 'storybook/test';
import pkg from '../package.json' with { type: 'json' };
import { ContextMenu } from './ContextMenu.js';
import '@pablo-v/menu/style.css';
import '@pablo-v/pixel-icons/style.css';
import './context-menu.css';

const meta = {
  title: 'Overlays/ContextMenu',
  component: ContextMenu,
  tags: ['autodocs'],
  parameters: { pixelui: { name: pkg.name, version: pkg.version } },
  argTypes: {
    content: { control: false },
    children: { control: false },
    onOpenChange: { control: false },
  },
  args: {
    'aria-label': 'File actions',
    content: (
      <>
        <MenuItem icon={<CopyIcon />} shortcut="⌘C">
          Copy
        </MenuItem>
        <MenuItem icon={<ShareIcon />}>Share</MenuItem>
        <MenuItem icon={<DownloadIcon />}>Download</MenuItem>
        <MenuSeparator />
        <MenuItem icon={<TrashIcon />} tone="danger" shortcut="⌫">
          Delete
        </MenuItem>
      </>
    ),
    children: (
      <div
        tabIndex={0}
        style={{
          display: 'grid',
          boxSizing: 'border-box',
          placeItems: 'center',
          width: 'min(360px, calc(100vw - 32px))',
          height: 200,
          border: '1px dashed var(--pxl-gray-600)',
          borderRadius: 'var(--pxl-radius-lg)',
          color: 'var(--pxl-fg-muted)',
          fontFamily: 'var(--pxl-font-sans)',
          fontSize: 'var(--pxl-text-sm)',
        }}
      >
        Right-click here, or focus and press Shift+F10
      </div>
    ),
  },
} satisfies Meta<typeof ContextMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Group related items under a label and disable the ones that do not apply. */
export const Grouped: Story = {
  args: {
    content: (
      <>
        <MenuGroup label="Edit">
          <MenuItem icon={<CopyIcon />} shortcut="⌘C">
            Copy
          </MenuItem>
          <MenuItem disabled>Paste</MenuItem>
        </MenuGroup>
        <MenuSeparator />
        <MenuGroup label="File">
          <MenuItem icon={<DownloadIcon />}>Download</MenuItem>
          <MenuItem icon={<TrashIcon />} tone="danger">
            Delete
          </MenuItem>
        </MenuGroup>
      </>
    ),
  },
};

/** With `disabled`, the browser's native context menu opens instead. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** Opened with a right-click and left open so the open state is audited. Shift+F10 needs a real key press and is covered in apps/docs/src/keyboard. */
export const OpenMenu: Story = {
  tags: ['!autodocs'],
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    const area = canvas.getByText('Right-click here, or focus and press Shift+F10');
    await userEvent.pointer({ keys: '[MouseRight]', target: area });
    await waitFor(() => expect(page.getByRole('menuitem', { name: /Copy/ })).toHaveFocus());
    await userEvent.keyboard('{ArrowDown}');
    await expect(page.getByRole('menuitem', { name: /Share/ })).toHaveFocus();
  },
};
