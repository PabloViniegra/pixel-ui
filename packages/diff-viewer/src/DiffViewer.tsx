'use client';

import { cx } from '@pablo-v/core';
import { type ComponentPropsWithRef, Fragment, type ReactNode, useMemo, useState } from 'react';
import { type DiffLine, diffLines } from './diff.js';

export interface DiffViewerProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** Text before the change. */
  oldValue: string;
  /** Text after the change. */
  newValue: string;
  /** Header label for the old text, usually a file name or version. */
  oldLabel?: ReactNode;
  /** Header label for the new text. */
  newLabel?: ReactNode;
  /**
   * Unchanged lines kept around each change; longer unchanged runs collapse behind a button.
   * `Infinity` shows every line. @default 3
   */
  context?: number;
  /** Screen reader prefix for added lines. @default 'Added' */
  addedLabel?: string;
  /** Screen reader prefix for removed lines. @default 'Removed' */
  removedLabel?: string;
  /** Label for a changed line missing its final newline. @default 'No newline at end of file' */
  noNewlineLabel?: string;
  /** Text of the button that reveals a collapsed run. @default (n) => `Show ${n} unchanged lines` */
  expandLabel?: (count: number) => string;
  /** Shown when both texts are equal. @default 'No changes' */
  emptyMessage?: ReactNode;
}

type Block = { kind: 'lines'; lines: DiffLine[] } | { kind: 'gap'; id: number; lines: DiffLine[] };

function toBlocks(lines: DiffLine[], context: number, opened: Set<number>): Block[] {
  const keep = lines.map(() => false);
  const radius = Math.max(0, Math.floor(context) || 0);
  let covered = 0;
  lines.forEach((line, i) => {
    if (line.type === 'equal') return;
    const end = Math.min(lines.length, i + radius + 1);
    keep.fill(true, Math.max(covered, i - radius), end);
    covered = end;
  });
  const blocks: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    const start = i;
    const kept = keep[i];
    while (i < lines.length && keep[i] === kept) i++;
    const run = lines.slice(start, i);
    // A one-line gap would take as much room as the line itself.
    const shown = kept || run.length < 2 || opened.has(start);
    const last = blocks[blocks.length - 1];
    if (shown && last?.kind === 'lines') {
      for (const line of run) last.lines.push(line);
    } else
      blocks.push(shown ? { kind: 'lines', lines: run } : { kind: 'gap', id: start, lines: run });
  }
  return blocks;
}

/** Cells in the header strip that shows the share of added and removed lines. */
const RATIO_CELLS = [0, 1, 2, 3, 4];

const markers = { add: '+', remove: '−', equal: ' ' } as const;

/** Unified line diff of two texts with line numbers and collapsible unchanged runs. */
export function DiffViewer({
  oldValue,
  newValue,
  oldLabel,
  newLabel,
  context = 3,
  addedLabel = 'Added',
  removedLabel = 'Removed',
  noNewlineLabel = 'No newline at end of file',
  expandLabel = (count) => `Show ${count} unchanged lines`,
  emptyMessage = 'No changes',
  className,
  ...rest
}: DiffViewerProps) {
  const lines = useMemo(() => diffLines(oldValue, newValue), [oldValue, newValue]);
  const [opened, setOpened] = useState<Set<number>>(() => new Set());
  const added = lines.filter((l) => l.type === 'add').length;
  const removed = lines.filter((l) => l.type === 'remove').length;
  const blocks = toBlocks(lines, context, opened);
  const header = oldLabel != null || newLabel != null;
  const sameLabel = oldLabel === newLabel;
  // Any addition or removal, however small, keeps at least one cell.
  const share = Math.round((RATIO_CELLS.length * added) / (added + removed || 1));
  const addedCells = Math.min(
    Math.max(share, added > 0 ? 1 : 0),
    RATIO_CELLS.length - (removed > 0 ? 1 : 0),
  );

  return (
    <div className={cx('pxl-diff-viewer', className)} {...rest}>
      <div className="pxl-diff-viewer__header">
        {header && (
          <span className="pxl-diff-viewer__files">
            {oldLabel}
            {oldLabel != null && newLabel != null && !sameLabel && (
              <span aria-hidden="true"> → </span>
            )}
            {!sameLabel && newLabel}
          </span>
        )}
        <span className="pxl-diff-viewer__stats">
          <span className="pxl-diff-viewer__added">
            +{added}
            <span className="pxl-visually-hidden"> {addedLabel.toLowerCase()}</span>
          </span>{' '}
          <span className="pxl-diff-viewer__removed">
            −{removed}
            <span className="pxl-visually-hidden"> {removedLabel.toLowerCase()}</span>
          </span>
          {added + removed > 0 && (
            <span className="pxl-diff-viewer__ratio" aria-hidden="true">
              {RATIO_CELLS.map((cell) => (
                <i key={cell} data-type={cell < addedCells ? 'add' : 'remove'} />
              ))}
            </span>
          )}
        </span>
      </div>
      {added + removed === 0 ? (
        <p className="pxl-diff-viewer__empty">{emptyMessage}</p>
      ) : (
        // Focusable so keyboard users can scroll long lines.
        <div className="pxl-diff-viewer__body" tabIndex={0}>
          {blocks.map((block) =>
            block.kind === 'gap' ? (
              <button
                key={`gap-${block.id}`}
                type="button"
                className="pxl-diff-viewer__expand"
                onClick={() => setOpened((prev) => new Set(prev).add(block.id))}
              >
                {expandLabel(block.lines.length)}
              </button>
            ) : (
              <Fragment key={`lines-${block.lines[0]?.oldLine}-${block.lines[0]?.newLine}`}>
                {block.lines.map((line) => (
                  <div
                    key={`${line.oldLine ?? ''}:${line.newLine ?? ''}`}
                    className="pxl-diff-viewer__line"
                    data-type={line.type}
                  >
                    <span className="pxl-diff-viewer__number" aria-hidden="true">
                      {line.oldLine}
                    </span>
                    <span className="pxl-diff-viewer__number" aria-hidden="true">
                      {line.newLine}
                    </span>
                    <span className="pxl-diff-viewer__marker" aria-hidden="true">
                      {markers[line.type]}
                    </span>
                    <code className="pxl-diff-viewer__code">
                      {line.type !== 'equal' && (
                        <span className="pxl-visually-hidden">
                          {line.type === 'add' ? addedLabel : removedLabel}:{' '}
                        </span>
                      )}
                      {line.text}
                      {line.noNewline && (
                        <>
                          {' '}
                          <em>{noNewlineLabel}</em>
                        </>
                      )}
                    </code>
                  </div>
                ))}
              </Fragment>
            ),
          )}
        </div>
      )}
    </div>
  );
}
