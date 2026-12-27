import { Button } from '@pablo-v/button';
import {
  ChevronDownIcon,
  CodeIcon,
  CopyIcon,
  ExternalLinkIcon,
  SettingsIcon,
  TrashIcon,
} from '@pablo-v/pixel-icons';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor, within } from 'storybook/test';
import pkg from '../package.json' with { type: 'json' };
import { Dropdown, Menu, MenuGroup, MenuItem, MenuSeparator } from './Menu.js';
import '@pablo-v/button/style.css';
import '@pablo-v/pixel-icons/style.css';
import './menu.css';

const items = (
  <>
    <MenuGroup label="Deployment">
      <MenuItem icon={<ExternalLinkIcon />} shortcut="⌘O">
        Visit
      </MenuItem>
      <MenuItem icon={<CopyIcon />} shortcut="⌘C">
        Copy URL
      </MenuItem>
      <MenuItem icon={<CodeIcon />}>View source</MenuItem>
      <MenuItem icon={<SettingsIcon />} disabled>
        Promote to production
      </MenuItem>
    </MenuGroup>
    <MenuSeparator />
    <MenuItem icon={<TrashIcon />} tone="danger" shortcut="⌘⌫">
      Delete
    </MenuItem>
  </>
);

const meta = {
  title: 'Overlays/Menu',
  component: Dropdown,
  tags: ['autodocs'],
  parameters: { pixelui: { name: pkg.name, version: pkg.version } },
  args: {
    trigger: (
      <Button variant="secondary" aria-label="Deployment actions" iconEnd={<ChevronDownIcon />}>
        Actions
      </Button>
    ),
    children: items,
  },
  argTypes: {
    side: { control: 'inline-radio', options: ['top', 'right', 'bottom', 'left'] },
    align: { control: 'inline-radio', options: ['start', 'center', 'end'] },
  },
  render: (args) => (
    <div style={{ padding: 48, minHeight: 320 }}>
      <Dropdown {...args} />
    </div>
  ),
} satisfies Meta<typeof Dropdown>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const InlineMenu: Story = {
  name: 'Menu (inline)',
  render: () => <Menu style={{ width: 260 }}>{items}</Menu>,
};

/** Keyboard only: Enter opens on the first item, arrows skip disabled items, Escape returns focus to the trigger. Left open so the open state is audited. */
export const KeyboardOpen: Story = {
  tags: ['!autodocs'],
  play: async ({ canvas, canvasElement, userEvent }) => {
    const page = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole('button', { name: 'Deployment actions' });
    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(page.getByRole('menuitem', { name: /Visit/ })).toHaveFocus());
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}');
    await expect(page.getByRole('menuitem', { name: /Delete/ })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveFocus());
    await userEvent.keyboard('{Enter}');
    await page.findByRole('menu');
  },
};
