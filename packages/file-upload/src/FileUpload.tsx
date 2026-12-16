'use client';

import {
  cx,
  useControllableState,
  useFormReset,
  useIsomorphicLayoutEffect,
  useMergedRefs,
} from '@pablo-v/core';
import { useFieldControl, useFieldLabelId } from '@pablo-v/field';
import { CloseIcon, FileIcon, UploadIcon, UploadingIcon, WarningIcon } from '@pablo-v/pixel-icons';
import {
  type ChangeEvent,
  type ComponentPropsWithRef,
  type DragEvent,
  type ReactNode,
  useId,
  useRef,
  useState,
} from 'react';

export type FileRejectionReason = 'type' | 'size' | 'count';

export interface FileRejection {
  file: File;
  reason: FileRejectionReason;
}

export interface FileUploadProps
  extends Omit<ComponentPropsWithRef<'div'>, 'onChange' | 'defaultValue'> {
  /** Selected files. Controlled when given. */
  value?: File[];
  /** Initial files when uncontrolled. */
  defaultValue?: File[];
  /** Called with the full list after files are added or removed. */
  onValueChange?: (files: File[]) => void;
  /** @deprecated Renamed to `onValueChange`; removed in 1.0. */
  onChange?: (files: File[]) => void;
  /** Files refused by `accept`, `maxSize` or `maxFiles`. */
  onReject?: (rejections: FileRejection[]) => void;
  /** Same syntax as the input attribute: `image/*,.pdf`. */
  accept?: string;
  /** Accepts more than one file. @default false */
  multiple?: boolean;
  /** Largest accepted file, in bytes. */
  maxSize?: number;
  /** Most files kept; extra ones are rejected. */
  maxFiles?: number;
  /** Blocks picking, dropping and removing. @default false */
  disabled?: boolean;
  /** Submits the files under this name with the form. */
  name?: string;
  /** Associates the input with a form by id, including a form outside the drop zone. */
  form?: string;
  /** Requires at least one file before the form submits. */
  required?: boolean;
  /** Shows the error style. Inside a `Field` with `error` this is automatic. */
  invalid?: boolean;
  /** @default 'Drop files here or browse' */
  label?: ReactNode;
  /** Secondary line under the label, e.g. the accepted types. */
  hint?: ReactNode;
  /** Accessible name of the file list. @default 'Selected files' */
  listLabel?: string;
  /** Accessible name of each remove button, from the file name. @default (name) => `Remove ${name}` */
  removeLabel?: (fileName: string) => string;
  /** Message shown under the zone for each refused file; `false` hides it. */
  rejectionMessage?: false | ((rejection: FileRejection) => ReactNode);
}

function matches(file: File, accept: string | undefined) {
  if (!accept) return true;
  const type = file.type.toLowerCase();
  const name = file.name.toLowerCase();
  return accept.split(',').some((raw) => {
    const rule = raw.trim().toLowerCase();
    if (!rule) return false;
    if (rule.startsWith('.')) return name.endsWith(rule);
    if (rule.endsWith('/*')) return type.startsWith(rule.slice(0, -1));
    return type === rule;
  });
}

const units = ['B', 'KB', 'MB', 'GB'];

export function formatBytes(bytes: number) {
  let n = bytes;
  let unit = 0;
  while (n >= 1024 && unit < units.length - 1) {
    n /= 1024;
    unit++;
  }
  return `${unit === 0 ? n : n.toFixed(n < 10 ? 1 : 0)} ${units[unit]}`;
}

function describeRejection(
  { file, reason }: FileRejection,
  maxSize: number | undefined,
  maxFiles: number,
) {
  if (reason === 'type') return `${file.name} is not an accepted file type`;
  if (reason === 'size') return `${file.name} is larger than ${formatBytes(maxSize ?? 0)}`;
  return `${file.name} was not added: the limit is ${maxFiles} ${maxFiles === 1 ? 'file' : 'files'}`;
}

const fileKey = (file: File) => `${file.name}-${file.size}-${file.lastModified}`;

/**
 * Drop zone over a native file input, with the chosen files listed below.
 * Click, Enter or Space opens the picker; dropped files are validated against
 * `accept`, `maxSize` and `maxFiles`.
 */
export function FileUpload({
  value: valueProp,
  defaultValue = [],
  onValueChange,
  onChange,
  onReject,
  accept,
  multiple = false,
  maxSize,
  maxFiles,
  disabled: disabledProp,
  name,
  form,
  required: requiredProp,
  invalid,
  label = 'Drop files here or browse',
  hint,
  listLabel = 'Selected files',
  removeLabel = (name) => `Remove ${name}`,
  rejectionMessage,
  className,
  ...rest
}: FileUploadProps) {
  const [files, setFiles, reset] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange: onValueChange ?? onChange,
  });
  const control = useFieldControl(
    {
      id: undefined as string | undefined,
      'aria-describedby': undefined as string | undefined,
      'aria-invalid': undefined as boolean | undefined,
      disabled: disabledProp,
      required: requiredProp,
    },
    invalid,
  );
  const disabled = control.disabled ?? false;
  const fieldLabelId = useFieldLabelId();
  const [dragging, setDragging] = useState(false);
  const [rejected, setRejected] = useState<FileRejection[]>([]);
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const mergedInputRef = useMergedRefs(
    inputRef,
    useFormReset(() => {
      syncInput(valueProp === undefined ? defaultValue : files);
      setRejected([]);
      reset();
    }),
  );
  const listRef = useRef<HTMLUListElement>(null);
  const limit = multiple ? (maxFiles ?? Number.POSITIVE_INFINITY) : 1;
  const errors =
    rejectionMessage === false
      ? []
      : rejected.map((rejection) => ({
          key: fileKey(rejection.file),
          message: rejectionMessage
            ? rejectionMessage(rejection)
            : describeRejection(rejection, maxSize, limit),
        }));

  const add = (incoming: File[]) => {
    const rejections: FileRejection[] = [];
    const accepted: File[] = [];
    const base = multiple ? files : [];
    const keys = new Set(base.map(fileKey));
    for (const file of incoming) {
      if (keys.has(fileKey(file))) continue;
      keys.add(fileKey(file));
      if (!matches(file, accept)) rejections.push({ file, reason: 'type' });
      else if (maxSize != null && file.size > maxSize) rejections.push({ file, reason: 'size' });
      else if (base.length + accepted.length >= limit) rejections.push({ file, reason: 'count' });
      else accepted.push(file);
    }
    if (accepted.length) setFiles([...base, ...accepted]);
    setRejected(rejections);
    if (rejections.length) onReject?.(rejections);
  };

  // The native input holds the kept files, so FormData, Server Actions and `required` see them.
  const syncInput = (list: File[]) => {
    const input = inputRef.current;
    if (!input || typeof DataTransfer === 'undefined') return;
    const transfer = new DataTransfer();
    for (const file of list) transfer.items.add(file);
    input.files = transfer.files;
  };

  useIsomorphicLayoutEffect(() => syncInput(files), [files]);

  // Focus moves to a neighbouring remove button, or back to the zone, so it is not lost with the row.
  const remove = (index: number) => {
    const buttons = listRef.current?.querySelectorAll<HTMLElement>('.pxl-file-upload__remove');
    const next = buttons?.[index + 1] ?? buttons?.[index - 1];
    if (next) next.focus();
    else inputRef.current?.focus();
    setRejected([]);
    setFiles(files.filter((_, j) => j !== index));
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);
    if (!disabled) add(Array.from(event.dataTransfer.files));
  };

  const handleInput = (event: ChangeEvent<HTMLInputElement>) => {
    const incoming = Array.from(event.target.files ?? []);
    syncInput(files);
    add(incoming);
  };

  return (
    <div
      className={cx('pxl-file-upload', className)}
      data-disabled={disabled || undefined}
      data-invalid={control['aria-invalid'] ? true : undefined}
      {...rest}
    >
      <label
        className="pxl-file-upload__zone"
        data-dragging={dragging || undefined}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
        }}
        onDrop={handleDrop}
      >
        <input
          ref={mergedInputRef}
          type="file"
          id={control.id}
          name={name}
          form={form}
          className="pxl-file-upload__input"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          required={control.required}
          aria-invalid={control['aria-invalid']}
          aria-labelledby={cx(fieldLabelId, `${id}-label`)}
          aria-describedby={
            cx(
              hint != null && `${id}-hint`,
              errors.length > 0 && `${id}-error`,
              control['aria-describedby'],
            ) || undefined
          }
          onChange={handleInput}
        />
        <span className="pxl-file-upload__icon" aria-hidden="true">
          {dragging ? <UploadingIcon /> : <UploadIcon />}
        </span>
        <span id={`${id}-label`} className="pxl-file-upload__label">
          {label}
        </span>
        {hint != null && (
          <span id={`${id}-hint`} className="pxl-file-upload__hint">
            {hint}
          </span>
        )}
      </label>
      {errors.length > 0 && (
        <div id={`${id}-error`} className="pxl-file-upload__error" role="alert">
          {errors.map(({ key, message }) => (
            <p key={key} className="pxl-file-upload__message">
              <WarningIcon className="pxl-file-upload__message-icon" />
              {message}
            </p>
          ))}
        </div>
      )}
      {files.length > 0 && (
        <ul ref={listRef} className="pxl-file-upload__list" aria-label={listLabel}>
          {files.map((file, i) => (
            <li key={fileKey(file)} className="pxl-file-upload__file">
              <FileIcon />
              <span className="pxl-file-upload__name">{file.name}</span>
              <span className="pxl-file-upload__size">{formatBytes(file.size)}</span>
              <button
                type="button"
                className="pxl-file-upload__remove"
                aria-label={removeLabel(file.name)}
                disabled={disabled}
                onClick={() => remove(i)}
              >
                <CloseIcon />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
