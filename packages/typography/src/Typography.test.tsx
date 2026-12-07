import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Code } from './Code.js';
import { Heading } from './Heading.js';
import { Text } from './Text.js';

describe('Heading', () => {
  it('renders the level as the element and derives the size from it', () => {
    render(<Heading level={3}>Settings</Heading>);
    expect(screen.getByRole('heading', { level: 3, name: 'Settings' })).toHaveAttribute(
      'data-size',
      'lg',
    );
  });

  it('keeps an explicit size independent of the level', () => {
    render(
      <Heading level={1} size="md">
        Title
      </Heading>,
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveAttribute('data-size', 'md');
  });
});

describe('Text', () => {
  it('renders a paragraph by default and another element with as', () => {
    const { rerender } = render(<Text>Body</Text>);
    expect(screen.getByText('Body').tagName).toBe('P');
    rerender(
      <Text as="span" tone="muted">
        Body
      </Text>,
    );
    expect(screen.getByText('Body').tagName).toBe('SPAN');
    expect(screen.getByText('Body')).toHaveAttribute('data-tone', 'muted');
  });
});

describe('Code', () => {
  it('renders inline code', () => {
    render(<Code>pnpm build</Code>);
    expect(screen.getByText('pnpm build').tagName).toBe('CODE');
  });
});
