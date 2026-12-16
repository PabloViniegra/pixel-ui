import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Chip } from './Chip.js';

function Tags() {
  const [tags, setTags] = useState(['react', 'vue', 'svelte']);
  return (
    <div>
      {tags.map((tag) => (
        <Chip key={tag} onRemove={() => setTags((t) => t.filter((x) => x !== tag))}>
          {tag}
        </Chip>
      ))}
    </div>
  );
}

describe('Chip', () => {
  it('toggles when selectable', async () => {
    const onSelectedChange = vi.fn();
    render(
      <Chip selected={false} onSelectedChange={onSelectedChange}>
        Preview
      </Chip>,
    );
    const toggle = screen.getByRole('button', { name: 'Preview', pressed: false });
    await userEvent.click(toggle);
    expect(onSelectedChange).toHaveBeenCalledWith(true);
  });

  it('is removed by click or by Backspace on the remove button', async () => {
    const onRemove = vi.fn();
    render(<Chip onRemove={onRemove}>react</Chip>);
    const remove = screen.getByRole('button', { name: 'Remove react' });
    await userEvent.click(remove);
    remove.focus();
    await userEvent.keyboard('{Backspace}');
    expect(onRemove).toHaveBeenCalledTimes(2);
  });

  it('moves focus to the next chip, or the previous one, when removed', async () => {
    render(<Tags />);
    await userEvent.click(screen.getByRole('button', { name: 'Remove vue' }));
    expect(screen.getByRole('button', { name: 'Remove svelte' })).toHaveFocus();
    await userEvent.keyboard('{Backspace}');
    expect(screen.getByRole('button', { name: 'Remove react' })).toHaveFocus();
  });

  it('is removed by Delete on a selectable chip', async () => {
    const onRemove = vi.fn();
    render(
      <Chip selected={false} onRemove={onRemove}>
        react
      </Chip>,
    );
    screen.getByRole('button', { name: 'react' }).focus();
    await userEvent.keyboard('{Delete}');
    expect(onRemove).toHaveBeenCalledOnce();
  });

  it('is plain text when neither selectable nor removable', () => {
    render(<Chip>static</Chip>);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
