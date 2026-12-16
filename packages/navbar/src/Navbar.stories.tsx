import { Button } from '@pablo-v/button';
import { CodeIcon, FolderIcon, TerminalIcon } from '@pablo-v/pixel-icons';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor } from 'storybook/test';
import pkg from '../package.json' with { type: 'json' };
import { Navbar, NavbarLink, NavbarMenu, NavbarMenuLink } from './Navbar.js';
import '@pablo-v/button/style.css';
import '@pablo-v/pixel-icons/style.css';
import './navbar.css';

const meta = {
  title: 'Navigation/Navbar',
  component: Navbar,
  tags: ['autodocs'],
  parameters: { pixelui: { name: pkg.name, version: pkg.version }, layout: 'fullscreen' },
  argTypes: {
    brand: { control: false },
    actions: { control: false },
  },
  args: {
    brand: <strong>Acme</strong>,
    actions: (
      <Button size="sm" variant="secondary">
        Sign in
      </Button>
    ),
  },
  render: (args) => (
    <div style={{ minHeight: 300, paddingTop: 48 }}>
      <Navbar {...args}>
        <NavbarLink href="#overview" current>
          Overview
        </NavbarLink>
        <NavbarMenu label="Products">
          <NavbarMenuLink
            href="#hosting"
            icon={<FolderIcon />}
            description="Deploy from Git in seconds."
          >
            Hosting
          </NavbarMenuLink>
          <NavbarMenuLink
            href="#functions"
            icon={<CodeIcon />}
            description="Run code close to your users."
          >
            Functions
          </NavbarMenuLink>
          <NavbarMenuLink
            href="#logs"
            icon={<TerminalIcon />}
            description="Search and stream every request."
          >
            Logs
          </NavbarMenuLink>
        </NavbarMenu>
        <NavbarMenu label="Resources">
          <NavbarMenuLink href="#docs">Docs</NavbarMenuLink>
          <NavbarMenuLink href="#changelog">Changelog</NavbarMenuLink>
        </NavbarMenu>
        <NavbarLink href="#pricing">Pricing</NavbarLink>
      </Navbar>
    </div>
  ),
} satisfies Meta<typeof Navbar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Narrow: Story = {
  decorators: [
    (Story) => (
      <div style={{ width: 375, maxWidth: '100%' }}>
        <Story />
      </div>
    ),
  ],
};

/**
 * Keyboard only: Tab reaches the Products menu and Enter expands it, going through the
 * Menu toggle first when the bar is collapsed. Left open so the open state is audited.
 */
export const KeyboardOpen: Story = {
  tags: ['!autodocs'],
  play: async ({ canvas, userEvent }) => {
    const tabTo = async (el: HTMLElement) => {
      for (let i = 0; i < 12 && document.activeElement !== el; i++) await userEvent.tab();
    };
    const toggle = canvas.queryByRole('button', { name: 'Menu' });
    if (toggle) {
      await tabTo(toggle);
      await userEvent.keyboard('{Enter}');
    }
    const trigger = await canvas.findByRole('button', { name: 'Products' });
    await tabTo(trigger);
    await expect(trigger).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() => expect(canvas.getByRole('link', { name: /Hosting/ })).toBeVisible());
  },
};
