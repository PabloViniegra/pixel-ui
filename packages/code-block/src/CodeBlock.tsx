import { CopyButton } from '@pablo-v/copy-button';
import { cx } from '@pablo-v/core';
import type { ComponentPropsWithRef, CSSProperties, ReactNode } from 'react';

export interface CodeBlockProps extends Omit<ComponentPropsWithRef<'div'>, 'children' | 'title'> {
  /** Source text. A single trailing newline is dropped. */
  code: string;
  /** Language name, shown in the header and set as `data-language` on the `<code>`. */
  language?: string;
  /** Header label, usually a file name. */
  title?: ReactNode;
  /** Shows line numbers. They are not part of the copied or selected text. @default false */
  lineNumbers?: boolean;
  /** Number of the first line, for excerpts. @default 1 */
  startLine?: number;
  /** Line numbers (as displayed) to mark, rendered as `<mark>`. */
  highlightLines?: readonly number[];
  /** Wraps long lines instead of scrolling horizontally. @default false */
  wrap?: boolean;
  /** Shows a copy button. @default true */
  copyable?: boolean;
  /** Accessible name of the copy button. @default 'Copy code' */
  copyLabel?: string;
}

export function CodeBlock({
  code,
  language,
  title,
  lineNumbers = false,
  startLine = 1,
  highlightLines,
  wrap = false,
  copyable = true,
  copyLabel = 'Copy code',
  className,
  ...rest
}: CodeBlockProps) {
  const text = code.endsWith('\n') ? code.slice(0, -1) : code;
  const lines = text.split('\n');
  const marked = new Set(highlightLines);
  const header = title != null || language != null || copyable;

  return (
    <div
      className={cx('pxl-code-block', className)}
      data-line-numbers={lineNumbers || undefined}
      data-wrap={wrap || undefined}
      {...rest}
    >
      {header && (
        <div className="pxl-code-block__header">
          {title != null && <span className="pxl-code-block__title">{title}</span>}
          {language != null && <span className="pxl-code-block__language">{language}</span>}
          {copyable && (
            <CopyButton
              className="pxl-code-block__copy"
              value={text}
              label={copyLabel}
              size="sm"
              variant="ghost"
            />
          )}
        </div>
      )}
      {/* Focusable so keyboard users can scroll overflowing code. */}
      <pre className="pxl-code-block__pre" tabIndex={0}>
        <code
          className="pxl-code-block__code"
          data-language={language}
          style={{ '--_start': startLine - 1 } as CSSProperties}
        >
          {lines.map((line, i) => {
            const Line = marked.has(startLine + i) ? 'mark' : 'span';
            // Each line keeps its newline so textContent and copied selections match `code`.
            return (
              // biome-ignore lint/suspicious/noArrayIndexKey: lines are positional
              <Line key={i} className="pxl-code-block__line">
                {i < lines.length - 1 ? `${line}\n` : line}
              </Line>
            );
          })}
        </code>
      </pre>
    </div>
  );
}
