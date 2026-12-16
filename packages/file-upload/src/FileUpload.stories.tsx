import { Field } from '@pablo-v/field';
import type { Meta, StoryObj } from '@storybook/react-vite';
import pkg from '../package.json' with { type: 'json' };
import { FileUpload } from './FileUpload.js';
import '@pablo-v/pixel-icons/style.css';
import './file-upload.css';
import '@pablo-v/field/style.css';

const meta = {
  title: 'Forms/FileUpload',
  component: FileUpload,
  tags: ['autodocs'],
  parameters: { pixelui: { name: pkg.name, version: pkg.version } },
  argTypes: {
    value: { control: false },
    defaultValue: { control: false },
    onValueChange: { control: false },
    onChange: { control: false },
    onReject: { control: false },
    rejectionMessage: { control: false },
    label: { control: 'text' },
    hint: { control: 'text' },
  },
  args: {
    multiple: true,
    accept: 'image/png,image/jpeg,application/pdf',
    maxSize: 5 * 1024 * 1024,
    maxFiles: 4,
    hint: 'PNG, JPG or PDF, up to 5 MB each',
    style: { maxWidth: 420 },
  },
} satisfies Meta<typeof FileUpload>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithFiles: Story = {
  args: {
    defaultValue: [
      new File([new Uint8Array(182_000)], 'invoice-2026-10.pdf', { type: 'application/pdf' }),
      new File([new Uint8Array(2_400_000)], 'screenshot.png', { type: 'image/png' }),
    ],
  },
};

export const Disabled: Story = { args: { disabled: true } };

export const Invalid: Story = {
  render: (args) => (
    <Field label="Invoice" error="Attach the invoice." required>
      <FileUpload {...args} name="invoice" required />
    </Field>
  ),
};
