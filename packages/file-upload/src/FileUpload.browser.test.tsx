import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { FileUpload } from './FileUpload.js';
import './file-upload.css';

let root: Root | undefined;
afterEach(() => {
  root?.unmount();
  document.body.replaceChildren();
});

const pdf = (name: string) => new File(['%PDF'], name, { type: 'application/pdf' });

describe('FileUpload in a native form', () => {
  it('submits the controlled selection when the picker proposes another file', async () => {
    const kept = pdf('kept.pdf');
    const onValueChange = vi.fn();
    root = createRoot(document.body.appendChild(document.createElement('div')));
    root.render(
      <form aria-label="Upload">
        <FileUpload name="doc" value={[kept]} label="Document" onValueChange={onValueChange} />
      </form>,
    );
    await userEvent.upload(page.getByLabelText('Document'), [pdf('new.pdf')]);
    expect(onValueChange.mock.lastCall?.[0][0].name).toBe('new.pdf');
    const form = page.getByRole('form').element() as HTMLFormElement;
    expect((new FormData(form).get('doc') as File).name).toBe('kept.pdf');
    await expect.element(page.getByText('kept.pdf')).toBeVisible();
  });

  it('repairs the native input on reset when the default selection is already displayed', async () => {
    root = createRoot(document.body.appendChild(document.createElement('div')));
    root.render(
      <>
        <form aria-label="Upload" id="upload">
          <button type="reset">Reset</button>
        </form>
        <FileUpload
          form="upload"
          name="doc"
          defaultValue={[pdf('default.pdf')]}
          label="Document"
          required
        />
      </>,
    );
    await userEvent.click(page.getByRole('button', { name: 'Reset' }));
    const form = page.getByRole('form').element() as HTMLFormElement;
    await expect.poll(() => (new FormData(form).get('doc') as File).name).toBe('default.pdf');
    expect(form.checkValidity()).toBe(true);
  });

  it('submits every kept file, across picks and removals', async () => {
    root = createRoot(document.body.appendChild(document.createElement('div')));
    root.render(
      <form aria-label="Upload">
        <FileUpload name="docs" multiple label="Documents" />
      </form>,
    );
    const input = page.getByLabelText('Documents');
    const form = () => page.getByRole('form').element() as HTMLFormElement;
    const names = () => new FormData(form()).getAll('docs').map((f) => (f as File).name);

    await userEvent.upload(input, [pdf('a.pdf')]);
    await userEvent.upload(input, [pdf('b.pdf')]);
    await expect.poll(names).toEqual(['a.pdf', 'b.pdf']);

    await userEvent.click(page.getByRole('button', { name: 'Remove a.pdf' }));
    await expect.poll(names).toEqual(['b.pdf']);
  });
});
