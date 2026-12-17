import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { PinInput } from './PinInput.js';

const cells = () => screen.getAllByRole('textbox');

function Example() {
  const [value, setValue] = useState('1234');
  return (
    <>
      <PinInput length={4} value={value} onValueChange={setValue} />
      <button type="button" onClick={() => setValue('9876')}>
        Reset
      </button>
    </>
  );
}

function Verify() {
  const [code, setCode] = useState('');
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState<(() => void) | null>(null);
  return (
    <>
      <PinInput
        aria-label="Code"
        length={4}
        value={code}
        onValueChange={setCode}
        disabled={pending}
        onComplete={() => {
          setPending(true);
          setDone(() => () => {
            setPending(false);
            setCode('');
          });
        }}
      />
      <button type="button" onClick={() => done?.()}>
        Reject
      </button>
    </>
  );
}

describe('PinInput', () => {
  it('preserves gaps with a controlled value and accepts external resets', async () => {
    render(<Example />);
    await userEvent.click(cells()[1] as HTMLElement);
    await userEvent.keyboard('{Delete}');
    expect(cells().map((c) => (c as HTMLInputElement).value)).toEqual(['1', '', '3', '4']);
    await userEvent.keyboard('2');
    expect(cells().map((c) => (c as HTMLInputElement).value)).toEqual(['1', '2', '3', '4']);
    await userEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(cells().map((c) => (c as HTMLInputElement).value)).toEqual(['9', '8', '7', '6']);
  });

  it.each(['{Delete}', '{Backspace}'])(
    'preserves later cells when deleting with %s',
    async (key) => {
      const onComplete = vi.fn();
      render(<PinInput length={4} defaultValue="1234" onComplete={onComplete} />);
      await userEvent.click(cells()[1] as HTMLElement);
      await userEvent.keyboard(key);
      expect(cells().map((c) => (c as HTMLInputElement).value)).toEqual(['1', '', '3', '4']);
      expect(onComplete).not.toHaveBeenCalled();
      await userEvent.keyboard('2');
      expect(cells().map((c) => (c as HTMLInputElement).value)).toEqual(['1', '2', '3', '4']);
      expect(onComplete).toHaveBeenLastCalledWith('1234');
    },
  );

  it('advances while typing, ignores invalid characters and completes', async () => {
    const onComplete = vi.fn();
    render(<PinInput aria-label="Code" length={4} onComplete={onComplete} />);
    expect(screen.getByRole('group', { name: 'Code' })).toBeInTheDocument();
    await userEvent.click(cells()[0] as HTMLElement);
    await userEvent.keyboard('1a23');
    expect(cells()[3]).toHaveFocus();
    await userEvent.keyboard('4');
    expect(cells().map((c) => (c as HTMLInputElement).value)).toEqual(['1', '2', '3', '4']);
    expect(onComplete).toHaveBeenCalledWith('1234');
  });

  it('spreads a paste across the cells', async () => {
    const onChange = vi.fn();
    render(<PinInput aria-label="Code" length={6} onValueChange={onChange} />);
    await userEvent.click(cells()[0] as HTMLElement);
    await userEvent.paste('12 34-56');
    expect(onChange).toHaveBeenLastCalledWith('123456');
    expect(cells()[5]).toHaveFocus();
  });

  it('clears backwards with Backspace', async () => {
    const onChange = vi.fn();
    render(<PinInput aria-label="Code" length={3} defaultValue="123" onValueChange={onChange} />);
    await userEvent.click(cells()[2] as HTMLElement);
    await userEvent.keyboard('{Backspace}{Backspace}');
    expect(onChange).toHaveBeenLastCalledWith('1');
    expect(cells()[1]).toHaveFocus();
  });

  it('sends focus to the first empty cell instead of leaving gaps', async () => {
    render(<PinInput aria-label="Code" length={4} />);
    await userEvent.click(cells()[3] as HTMLElement);
    expect(cells()[0]).toHaveFocus();
  });

  it('uppercases alphanumeric codes', async () => {
    const onChange = vi.fn();
    render(<PinInput aria-label="Code" length={2} type="alphanumeric" onValueChange={onChange} />);
    await userEvent.click(cells()[0] as HTMLElement);
    await userEvent.keyboard('a9');
    expect(onChange).toHaveBeenLastCalledWith('A9');
  });

  it('hides masked characters from assistive technology as password cells', async () => {
    const onChange = vi.fn();
    const { container } = render(
      <PinInput aria-label="PIN" length={2} mask defaultValue="1" onValueChange={onChange} />,
    );
    const masked = container.querySelectorAll('input');
    expect(screen.queryAllByRole('textbox')).toHaveLength(0);
    expect(masked[0]).toHaveAttribute('type', 'password');
    await userEvent.click(masked[1] as HTMLElement);
    await userEvent.keyboard('2');
    expect(onChange).toHaveBeenLastCalledWith('12');
  });

  it('lets Tab leave a partly filled code', async () => {
    render(
      <>
        <PinInput aria-label="Code" length={4} defaultValue="1" />
        <button type="button">Next</button>
      </>,
    );
    await userEvent.tab();
    expect(cells()[1]).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus();
  });

  it('returns focus to the first cell when re-enabled after a rejected code', async () => {
    render(<Verify />);
    await userEvent.click(cells()[0] as HTMLElement);
    await userEvent.keyboard('1234');
    expect(cells()[0]).toBeDisabled();
    screen.getByRole('button', { name: 'Reject' }).click();
    expect(await screen.findAllByRole('textbox')).toSatisfy((list: HTMLElement[]) =>
      list.every((c) => !(c as HTMLInputElement).value),
    );
    expect(cells()[0]).toHaveFocus();
  });

  it('leaves focus alone when the user moved elsewhere while disabled', async () => {
    render(<Verify />);
    await userEvent.click(cells()[0] as HTMLElement);
    await userEvent.keyboard('1234');
    await userEvent.click(screen.getByRole('button', { name: 'Reject' }));
    expect(screen.getByRole('button', { name: 'Reject' })).toHaveFocus();
  });
});

describe('PinInput in forms', () => {
  it('returns to defaultValue when its form resets', async () => {
    render(
      <form>
        <PinInput length={4} name="code" defaultValue="12" />
        <button type="reset">Reset</button>
      </form>,
    );
    await userEvent.click(cells()[2] as HTMLElement);
    await userEvent.keyboard('34');
    await userEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(cells().map((c) => (c as HTMLInputElement).value)).toEqual(['1', '2', '', '']);
  });
});

describe('PinInput autofill', () => {
  it('spreads a full code autofilled over a filled first cell', async () => {
    const onComplete = vi.fn();
    render(<PinInput defaultValue="1" onComplete={onComplete} />);
    fireEvent.change(cells()[0] as HTMLElement, { target: { value: '123456' } });
    expect(onComplete).toHaveBeenCalledWith('123456');
  });

  it('marks only the first cell for one-time codes, and accepts another hint', () => {
    const { unmount } = render(<PinInput />);
    expect(cells()[0]).toHaveAttribute('autocomplete', 'one-time-code');
    expect(cells()[1]).toHaveAttribute('autocomplete', 'off');
    unmount();
    render(<PinInput mask autoComplete="off" />);
    expect(document.querySelector('input')).toHaveAttribute('autocomplete', 'off');
  });
});

const formOf = (el: Element) => el.closest('form') as HTMLFormElement;

describe('PinInput in a form', () => {
  it('leaves a disabled value out of the form data', () => {
    render(
      <form>
        <PinInput aria-label="Code" name="pin" defaultValue="123456" disabled />
      </form>,
    );
    expect([...new FormData(formOf(screen.getByRole('group'))).keys()]).toEqual([]);
  });

  it('blocks submission until a required code is complete', async () => {
    render(
      <form>
        <PinInput aria-label="Code" name="pin" length={4} required />
      </form>,
    );
    const form = formOf(screen.getByRole('group'));
    expect(form.checkValidity()).toBe(false);
    await userEvent.type(screen.getByRole('textbox', { name: 'Character 1 of 4' }), '123');
    expect(form.checkValidity()).toBe(false);
    await userEvent.type(screen.getByRole('textbox', { name: 'Character 4 of 4' }), '4');
    expect(form.checkValidity()).toBe(true);
  });
});
