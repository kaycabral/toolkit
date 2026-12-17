'use client'

import { UploadIcon, XIcon } from 'lucide-react'
import * as React from 'react'

import { cn } from '../lib/cn'
import { Spinner } from './spinner'

type DropzoneRejection = { file: File; reason: 'type' | 'size' | 'count' }

type DropzoneProps = Omit<React.ComponentProps<'button'>, 'onDrop' | 'type' | 'children'> & {
  /** Same syntax as `<input accept>`: MIME types, `image/*` wildcards, `.ext`. */
  accept?: string
  multiple?: boolean
  /** Largest accepted file, in bytes. */
  maxSize?: number
  /** Called with the accepted files and the ones filtered out (with why). */
  onFiles: (files: File[], rejected: DropzoneRejection[]) => void
  /** Main line; defaults to a pt-BR call to action. */
  children?: React.ReactNode
  /** Secondary line (formats, size limit), linked via `aria-describedby`. */
  hint?: React.ReactNode
  /** Error message; marks the zone invalid and is announced with the hint. */
  error?: React.ReactNode
  /** Accessible name of the hidden file input (unique per page when there are several zones). */
  inputLabel?: string
  /**
   * Form field name. When set, the hidden input keeps the accepted files so a
   * surrounding `<form>` (server action, `FormData`) submits them under this name.
   */
  name?: string
}

function matchesAccept(file: File, accept: string | undefined): boolean {
  if (!accept) return true
  const name = file.name.toLowerCase()
  const type = file.type.toLowerCase()
  return accept
    .split(',')
    .map((rule) => rule.trim().toLowerCase())
    .some((rule) => {
      if (rule.startsWith('.')) return name.endsWith(rule)
      if (rule.endsWith('/*')) return type.startsWith(rule.slice(0, -1))
      return type === rule
    })
}

function partition(
  list: File[],
  { accept, maxSize, multiple }: Pick<DropzoneProps, 'accept' | 'maxSize' | 'multiple'>,
) {
  const files: File[] = []
  const rejected: DropzoneRejection[] = []
  for (const file of list) {
    if (!matchesAccept(file, accept)) rejected.push({ file, reason: 'type' })
    else if (maxSize !== undefined && file.size > maxSize) rejected.push({ file, reason: 'size' })
    else if (!multiple && files.length > 0) rejected.push({ file, reason: 'count' })
    else files.push(file)
  }
  return { files, rejected }
}

function keepInForm(input: HTMLInputElement, files: File[]) {
  if (files.length === 0) {
    input.value = ''
    return
  }
  const transfer = new DataTransfer()
  for (const file of files) transfer.items.add(file)
  input.files = transfer.files
}

/**
 * File drop area: drag files onto it or activate it (click, Enter, Space) to
 * open the file picker. Files are filtered by `accept`, `maxSize` and
 * `multiple` before `onFiles`. With `name`, the accepted files also travel
 * with the surrounding form.
 */
function Dropzone({
  accept,
  multiple = false,
  maxSize,
  onFiles,
  disabled,
  hint,
  error,
  inputLabel = 'Selecionar arquivos',
  name,
  children,
  className,
  ...props
}: DropzoneProps) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const depth = React.useRef(0)
  const [dragging, setDragging] = React.useState(false)
  const hintId = React.useId()
  const errorId = React.useId()
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ')

  const deliver = (list: FileList | null) => {
    const all = Array.from(list ?? [])
    const { files, rejected } = partition(all, { accept, maxSize, multiple })
    const input = inputRef.current
    if (name && input && files.length !== all.length) keepInForm(input, files)
    onFiles(files, rejected)
  }

  const onDragEnter = (event: React.DragEvent) => {
    event.preventDefault()
    if (disabled) return
    depth.current += 1
    setDragging(true)
  }
  const onDragLeave = () => {
    depth.current = Math.max(0, depth.current - 1)
    if (depth.current === 0) setDragging(false)
  }
  const onDrop = (event: React.DragEvent) => {
    event.preventDefault()
    depth.current = 0
    setDragging(false)
    if (!disabled) deliver(event.dataTransfer.files)
  }

  return (
    <div data-slot="dropzone" className={cn('grid gap-1.5', className)}>
      <button
        type="button"
        data-slot="dropzone-area"
        data-dragging={dragging || undefined}
        disabled={disabled}
        data-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        onClick={() => inputRef.current?.click()}
        onDragEnter={onDragEnter}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        className="border-input text-muted-foreground hover:bg-accent/50 focus-visible:border-ring focus-visible:ring-ring/50 data-invalid:border-destructive data-dragging:border-interactive data-dragging:bg-interactive/5 data-dragging:text-interactive flex min-h-32 w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-6 text-center text-ui transition-colors outline-none focus-visible:ring-3 disabled:pointer-events-none disabled:opacity-50"
        {...props}
      >
        <UploadIcon aria-hidden className="size-5" />
        <span className="text-foreground font-medium">
          {children ?? 'Arraste arquivos aqui ou clique para selecionar'}
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        aria-label={inputLabel}
        hidden
        tabIndex={-1}
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        name={name}
        onChange={(event) => {
          deliver(event.target.files)
          if (!name) event.target.value = ''
        }}
      />
      {hint ? (
        <p id={hintId} data-slot="dropzone-hint" className="text-muted-foreground text-xs">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} data-slot="dropzone-error" className="text-destructive text-xs">
          {error}
        </p>
      ) : null}
    </div>
  )
}

/**
 * Grid of what was already picked (photos of a listing, attachments), shown
 * above or below the `Dropzone`: three square tiles per row on phones, four
 * from `md`. Fill it with `DropzonePreview`s.
 */
function DropzonePreviews({ className, ...props }: React.ComponentProps<'ul'>) {
  return (
    <ul
      data-slot="dropzone-previews"
      className={cn('grid grid-cols-3 gap-2 md:grid-cols-4 md:gap-3', className)}
      {...props}
    />
  )
}

type DropzonePreviewProps = Omit<React.ComponentProps<'li'>, 'children'> & {
  /** The thumbnail: an `<img>` or `next/image` with `fill`; covers the tile. */
  children: React.ReactNode
  /** Shows the round ✕ in the corner and calls this on click. */
  onRemove?: () => void
  /** Accessible name of the ✕; name the file when there are several. */
  removeLabel?: string
  /** Still uploading: dims the tile, shows a spinner and hides the ✕. */
  pending?: boolean
}

/** One square tile of `DropzonePreviews`, with an optional remove ✕. */
function DropzonePreview({
  children,
  onRemove,
  removeLabel = 'Remover',
  pending = false,
  className,
  ...props
}: DropzonePreviewProps) {
  return (
    <li
      data-slot="dropzone-preview"
      data-pending={pending || undefined}
      aria-busy={pending || undefined}
      className={cn(
        'bg-muted relative aspect-square overflow-hidden rounded-xl',
        '[&_img]:size-full [&_img]:object-cover data-pending:[&_img]:opacity-50',
        className,
      )}
      {...props}
    >
      {children}
      {pending ? (
        <span className="absolute inset-0 flex items-center justify-center">
          <Spinner className="size-5" />
        </span>
      ) : null}
      {onRemove && !pending ? (
        <button
          type="button"
          aria-label={removeLabel}
          onClick={onRemove}
          // 24px disc, 44px hit area (the ::after) for touch.
          className="bg-foreground/70 text-background hover:bg-foreground/85 focus-visible:ring-ring/50 absolute top-1.5 right-1.5 flex size-6 items-center justify-center rounded-full outline-none backdrop-blur-sm transition-colors after:absolute after:-inset-2.5 focus-visible:ring-3"
        >
          <XIcon aria-hidden className="size-3.5" />
        </button>
      ) : null}
    </li>
  )
}

export {
  Dropzone,
  DropzonePreview,
  DropzonePreviews,
  type DropzonePreviewProps,
  type DropzoneProps,
  type DropzoneRejection,
}
