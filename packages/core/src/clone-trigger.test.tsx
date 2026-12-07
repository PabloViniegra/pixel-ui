import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { cloneTrigger } from './clone-trigger.js';

function serverLazy(element: ReactElement): ReactElement {
  const payload = Object.assign(Promise.resolve(element), { status: 'fulfilled', value: element });
  return { $$typeof: Symbol.for('react.lazy'), _payload: payload, _init: () => element } as never;
}

function Trigger({ trigger, onOpen }: { trigger: ReactElement; onOpen: () => void }) {
  return cloneTrigger(trigger, { onClick: onOpen, 'aria-haspopup': 'dialog' });
}

describe('cloneTrigger', () => {
  it('wires a trigger that a Server Component passed as a lazy element', async () => {
    const onOpen = vi.fn();
    render(<Trigger trigger={serverLazy(<button type="button">Open</button>)} onOpen={onOpen} />);
    const button = screen.getByRole('button', { name: 'Open' });
    expect(button).toHaveAttribute('aria-haspopup', 'dialog');
    await userEvent.click(button);
    expect(onOpen).toHaveBeenCalledOnce();
  });
});
