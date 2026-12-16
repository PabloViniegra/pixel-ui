import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { CodeBlock } from './CodeBlock.js';

const code = 'const a = 1;\n\nconsole.log(a);\n';

describe('CodeBlock', () => {
  it('renders the code verbatim, without the trailing newline', () => {
    const { container } = render(<CodeBlock code={code} lineNumbers />);
    expect(container.querySelector('code')?.textContent).toBe('const a = 1;\n\nconsole.log(a);');
    expect(container.querySelectorAll('.pxl-code-block__line')).toHaveLength(3);
  });

  it('marks highlighted lines, counting from startLine', () => {
    const { container } = render(<CodeBlock code={code} startLine={10} highlightLines={[12]} />);
    const marks = container.querySelectorAll('mark');
    expect(marks).toHaveLength(1);
    expect(marks[0]).toHaveTextContent('console.log(a);');
  });

  it('shows title and language, and tags the code with the language', () => {
    const { container } = render(<CodeBlock code={code} title="index.ts" language="ts" />);
    expect(screen.getByText('index.ts')).toBeInTheDocument();
    expect(container.querySelector('code')).toHaveAttribute('data-language', 'ts');
  });

  it('copies the code', async () => {
    const user = userEvent.setup();
    render(<CodeBlock code={code} />);
    await user.click(screen.getByRole('button', { name: 'Copy code' }));
    expect(await navigator.clipboard.readText()).toBe('const a = 1;\n\nconsole.log(a);');
  });

  it('can drop the header entirely', () => {
    const { container } = render(<CodeBlock code={code} copyable={false} />);
    expect(screen.queryByRole('button')).toBeNull();
    expect(container.querySelector('.pxl-code-block__header')).toBeNull();
  });

  it('lets keyboard users reach the scroll area', () => {
    const { container } = render(<CodeBlock code={code} />);
    expect(container.querySelector('pre')).toHaveAttribute('tabindex', '0');
  });
});
