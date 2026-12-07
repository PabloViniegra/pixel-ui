import { Button } from '@pablo-v/button';
import { FolderIcon, PlusIcon, SearchIcon } from '@pablo-v/pixel-icons';
import type { Meta, StoryObj } from '@storybook/react-vite';
import pkg from '../package.json' with { type: 'json' };
import { EmptyState } from './EmptyState.js';
import '@pablo-v/button/style.css';
import '@pablo-v/pixel-icons/style.css';
import './empty-state.css';

const meta = {
  title: 'Feedback/EmptyState',
  component: EmptyState,
  tags: ['autodocs'],
  parameters: { pixelui: { name: pkg.name, version: pkg.version } },
  args: {
    icon: <FolderIcon />,
    title: 'No projects yet',
    description: 'Projects group your deployments, domains and environment variables.',
    bordered: true,
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 560 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: (
      <>
        <Button iconStart={<PlusIcon />}>New project</Button>
        <Button variant="secondary">Import repository</Button>
      </>
    ),
  },
};

export const NoResults: Story = {
  args: {
    icon: <SearchIcon />,
    title: 'No results for “billing”',
    description: 'Check the spelling or try a broader search.',
    bordered: false,
    children: <Button variant="ghost">Clear search</Button>,
  },
};

export const TextOnly: Story = {
  args: { icon: undefined, description: undefined, title: 'Nothing here' },
};
