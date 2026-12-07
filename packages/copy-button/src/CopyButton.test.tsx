import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CopyButton } from './CopyButton.js';

describe('CopyButton', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('copies the value, announces it and resets after the timeout', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const onCopy = vi.fn();
    render(<CopyButton value="secret-token" label="Copy token" timeout={1000} onCopy={onCopy} />);

    await user.click(screen.getByRole('button', { name: 'Copy token' }));

    await expect(navigator.clipboard.readText()).resolves.toBe('secret-token');
    expect(onCopy).toHaveBeenCalledWith('secret-token');
    expect(screen.getByRole('status')).toHaveTextContent('Copied');
    expect(screen.getByRole('button')).toHaveAttribute('data-copied');

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    expect(screen.getByRole('button')).not.toHaveAttribute('data-copied');
  });

  it('restarts the timeout when copied again', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<CopyButton value="x" timeout={1000} />);
    const button = screen.getByRole('button', { name: 'Copy' });

    await user.click(button);
    act(() => {
      vi.advanceTimersByTime(800);
    });
    await user.click(button);
    act(() => {
      vi.advanceTimersByTime(800);
    });
    expect(button).toHaveAttribute('data-copied');

    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(button).not.toHaveAttribute('data-copied');
  });

  it('shows and announces a refused clipboard write', async () => {
    const user = userEvent.setup();
    const error = new Error('denied');
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(error);
    const onCopyError = vi.fn();
    render(<CopyButton value="x" onCopyError={onCopyError} />);

    await user.click(screen.getByRole('button', { name: 'Copy' }));

    expect(onCopyError).toHaveBeenCalledWith(error);
    expect(screen.getByRole('button')).not.toHaveAttribute('data-copied');
    expect(screen.getByRole('button')).toHaveAttribute('data-error');
    expect(screen.getByRole('status')).toHaveTextContent('Copy failed');
  });

  it('keeps its children as the name while the visible label swaps', async () => {
    const user = userEvent.setup();
    render(<CopyButton value="x">Copy link</CopyButton>);
    const button = screen.getByRole('button', { name: 'Copy link' });
    expect(button).not.toHaveAttribute('data-icon-only');

    await user.click(button);

    expect(button).toHaveAttribute('data-copied');
    expect(button).toHaveAccessibleName('Copy link');
    expect(screen.getByText('Copied', { selector: '[aria-hidden]' })).toBeInTheDocument();
  });
});
