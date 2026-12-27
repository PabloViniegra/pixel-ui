import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import pkg from '../package.json' with { type: 'json' };
import { Carousel } from './Carousel.js';
import '@pablo-v/button/style.css';
import '@pablo-v/pixel-icons/style.css';
import './carousel.css';

const releases = [
  { title: 'Tree view', body: 'Browse nested files and folders with the keyboard.' },
  { title: 'Diff viewer', body: 'Review line changes with collapsible context.' },
  { title: 'Virtual list', body: 'Scroll ten thousand log lines without lag.' },
  { title: 'Carousel', body: 'Swipe through highlights, or let them rotate.' },
];

const slides = releases.map((release) => (
  <article
    key={release.title}
    style={{
      display: 'grid',
      alignContent: 'center',
      gap: 8,
      height: '100%',
      minHeight: 200,
      padding: 32,
      boxSizing: 'border-box',
      background: 'var(--pxl-bg-subtle)',
      border: '1px solid var(--pxl-border)',
      borderRadius: 'var(--pxl-radius-lg)',
    }}
  >
    <h3 style={{ margin: 0, fontSize: 'var(--pxl-text-xl)', fontWeight: 600, lineHeight: 1.2 }}>
      {release.title}
    </h3>
    <p style={{ margin: 0, color: 'var(--pxl-fg-muted)', fontSize: 'var(--pxl-text-md)' }}>
      {release.body}
    </p>
  </article>
));

const meta = {
  title: 'Data display/Carousel',
  component: Carousel,
  tags: ['autodocs'],
  parameters: { pixelui: { name: pkg.name, version: pkg.version } },
  args: { 'aria-label': 'New components', children: slides },
  decorators: [(Story) => <div style={{ maxWidth: 480 }}>{Story()}</div>],
} satisfies Meta<typeof Carousel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Autoplay: Story = {
  args: { autoplay: 4000, loop: true },
};

export const Controlled: Story = {
  render: (args) => {
    const [value, setValue] = useState(2);
    return (
      <div style={{ display: 'grid', gap: 12 }}>
        <Carousel {...args} value={value} onValueChange={setValue} />
        <p style={{ margin: 0, color: 'var(--pxl-fg-muted)', fontSize: 'var(--pxl-text-sm)' }}>
          Showing: {releases[value]?.title}
        </p>
      </div>
    );
  },
};

export const RightToLeft: Story = {
  decorators: [(Story) => <div dir="rtl">{Story()}</div>],
};
