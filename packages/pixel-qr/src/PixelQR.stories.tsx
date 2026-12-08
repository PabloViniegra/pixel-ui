import type { Meta, StoryObj } from '@storybook/react-vite';
import pkg from '../package.json' with { type: 'json' };
import { PixelQR } from './PixelQR.js';
import './pixel-qr.css';

const meta = {
  title: 'Signature/PixelQR',
  component: PixelQR,
  tags: ['autodocs'],
  parameters: { pixelui: { name: pkg.name, version: pkg.version } },
  args: {
    value: 'otpauth://totp/Acme:ada@example.com?secret=JBSWY3DPEHPK3PXP&issuer=Acme',
    label: 'QR code to add Acme to your authenticator app',
    size: 160,
  },
  argTypes: {
    level: { control: 'inline-radio', options: ['L', 'M', 'Q', 'H'] },
    margin: { control: { type: 'range', min: 0, max: 8 } },
  },
} satisfies Meta<typeof PixelQR>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Url: Story = {
  args: { value: 'https://pixel-ui.dev', label: 'QR code linking to pixel-ui.dev', level: 'H' },
};
