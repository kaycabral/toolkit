'use client'

import { Check, X } from 'lucide-react'
import { Dialog as DialogPrimitive } from 'radix-ui'
import * as React from 'react'

import { useMobileState } from '../hooks/use-mobile'
import { pendingLabelFor, useSubmitGuard } from '../hooks/use-submit-guard'
import { useThemeRepaintKey } from '../hooks/use-theme-repaint-key'
import { cn } from '../lib/cn'
import {
  MOBILE_BAR_ROW,
  MOBILE_ROUND_BUTTON,
  MOBILE_SHEET_BAR,
  MOBILE_SHEET_CONTENT,
} from '../lib/mobile-chrome'
import { Button } from './button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './dialog'
import { Spinner } from './spinner'

// The "create something" modal of every app (space, account, goal…), as the
// Claude app's "Criar projeto": on phones a full sheet with ✕ on the left, the
// title in the middle and a round ✓ on the right that lights up once the form
// can be sent; labels sit above pill fields. Larger screens get a regular
// dialog with Cancelar / the submit button in the footer. The app supplies the
// fields; the DS owns the chrome and the field looks.

// Phones: pill fields on raised fill, labels above (Claude's create sheet).
const PHONE_FIELDS = cn(
  '[&_[data-slot=input]]:h-12 [&_[data-slot=input]]:rounded-full [&_[data-slot=input]]:bg-sheet-raised [&_[data-slot=input]]:px-4 [&_[data-slot=input]]:text-base',
  '[&_[data-slot=select-trigger]]:h-12 [&_[data-slot=select-trigger]]:w-full [&_[data-slot=select-trigger]]:rounded-full [&_[data-slot=select-trigger]]:bg-sheet-raised [&_[data-slot=select-trigger]]:px-4 [&_[data-slot=select-trigger]]:text-base',
  '[&_[data-slot=textarea]]:bg-sheet-raised [&_[data-slot=textarea]]:rounded-3xl [&_[data-slot=textarea]]:px-4 [&_[data-slot=textarea]]:text-base',
  '[&_[data-slot=field-label]]:text-muted-foreground [&_[data-slot=field-label]]:px-1 [&_[data-slot=field-label]]:text-base [&_[data-slot=field-label]]:font-medium',
  '[&_[data-slot=label]]:text-muted-foreground [&_[data-slot=label]]:px-1 [&_[data-slot=label]]:text-base [&_[data-slot=label]]:font-medium',
  // An input with an addon (R$, a search icon): the group is the pill.
  '[&_[data-slot=input-group]]:h-12 [&_[data-slot=input-group]]:rounded-full [&_[data-slot=input-group]]:bg-sheet-raised [&_[data-slot=input-group]]:px-2 [&_[data-slot=input-group]_[data-slot=input]]:h-auto [&_[data-slot=input-group]_[data-slot=input]]:bg-transparent',
)

/**
 * The bar of a phone sheet (Claude's "Criar projeto"): ✕ on the left, the
 * title centered, extra icon buttons (`actions`) and the round ✓ on the right.
 * The ✓ is a submit button — of the surrounding form, or of `form` (an id).
 * Use inside a `DialogContent` with `SHEET_DIALOG_CLASS`; `CreateDialog`
 * builds on it, and screens with their own form (an editor) can use it alone.
 */
export function SheetBar({
  title,
  description,
  closeLabel = 'Cancelar',
  onClose,
  submitLabel,
  submitDisabled = false,
  submitPending = false,
  form,
  actions,
  className,
}: {
  title: React.ReactNode
  /** For readers only (the bar has no room). */
  description?: React.ReactNode
  /** Accessible name of the ✕. */
  closeLabel?: string
  /** Runs on ✕; without it the ✕ closes the surrounding dialog. */
  onClose?: () => void
  /** Accessible name of the ✓; no ✓ without it. */
  submitLabel?: string
  submitDisabled?: boolean
  /** A submit in flight: the ✓ turns into a spinner and stays disabled. */
  submitPending?: boolean
  /** Id of the form the ✓ submits (else the form around the bar). */
  form?: string
  /** Icon buttons before the ✓ (e.g. delete, duplicate). */
  actions?: React.ReactNode
  className?: string
}) {
  const repaintKey = useThemeRepaintKey()
  return (
    <div
      key={repaintKey}
      data-slot="sheet-bar"
      className={cn(
        MOBILE_SHEET_BAR,
        'relative flex shrink-0 items-center gap-2 px-4',
        MOBILE_BAR_ROW,
        className,
      )}
    >
      {onClose ? (
        <button
          type="button"
          aria-label={closeLabel}
          className={MOBILE_ROUND_BUTTON}
          onClick={onClose}
        >
          <X aria-hidden />
        </button>
      ) : (
        <DialogPrimitive.Close aria-label={closeLabel} className={MOBILE_ROUND_BUTTON}>
          <X aria-hidden />
        </DialogPrimitive.Close>
      )}
      <DialogTitle className="pointer-events-none absolute inset-x-20 truncate text-center text-base font-semibold">
        {title}
      </DialogTitle>
      {description ? (
        <DialogDescription className="sr-only">{description}</DialogDescription>
      ) : null}
      <div className="ml-auto flex items-center gap-2">
        {actions}
        {submitLabel ? (
          <button
            type="submit"
            form={form}
            aria-label={submitLabel}
            aria-busy={submitPending || undefined}
            data-pending={submitPending ? '' : undefined}
            disabled={submitDisabled || submitPending}
            className={cn(
              MOBILE_ROUND_BUTTON,
              'disabled:pointer-events-none disabled:opacity-50',
              submitPending && 'disabled:opacity-100',
              (!submitDisabled || submitPending) &&
                'bg-primary text-primary-foreground hover:bg-primary/90 border-transparent',
            )}
          >
            {submitPending ? <Spinner /> : <Check aria-hidden />}
          </button>
        ) : null}
      </div>
    </div>
  )
}

/** `DialogContent` class of a phone sheet: full screen under the status bar. */
export const SHEET_DIALOG_CLASS = MOBILE_SHEET_CONTENT

export type CreateDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** "Criar projeto", "Nova conta"… */
  title: string
  /** Optional line under the title (larger screens; phones keep it for readers). */
  description?: React.ReactNode
  /**
   * Runs on submit (the ✓, the footer button or Enter) with the form's data
   * (fields need a `name`). Return the request's promise and the dialog shows
   * the pending state and ignores further submits until it settles.
   */
  onSubmit: (data: FormData) => void | Promise<unknown>
  /** The form is complete: lights the ✓ / enables the submit button. */
  canSubmit?: boolean
  /** Sending (e.g. a transition's `isPending`): spinner, submits ignored. */
  pending?: boolean
  /** Progress label while pending; derived from `submitLabel` ("Criando…"). */
  pendingLabel?: string
  /** Label of the submit (footer text, ✓'s accessible name). Defaults to "Criar". */
  submitLabel?: string
  /** Label of the cancel / ✕. Defaults to "Cancelar". */
  cancelLabel?: string
  /** The fields (`Field` + `FieldLabel` + `Input`/`Select`/`Textarea`…). */
  children: React.ReactNode
  className?: string
}

export function CreateDialog({
  open,
  onOpenChange,
  title,
  description,
  onSubmit,
  canSubmit = true,
  pending: pendingProp = false,
  pendingLabel,
  submitLabel = 'Criar',
  cancelLabel = 'Cancelar',
  children,
  className,
}: CreateDialogProps) {
  const formId = React.useId()
  const mobile = useMobileState() === true
  const { pending, run } = useSubmitGuard(pendingProp)
  const progress = pendingLabel ?? pendingLabelFor(submitLabel)
  const disabled = !canSubmit
  const form = (
    <form
      id={formId}
      data-slot="create-dialog-form"
      aria-busy={pending || undefined}
      // One column that may shrink below its content, so wide fields never
      // push the sheet sideways.
      className={cn(
        'grid grid-cols-[minmax(0,1fr)] gap-4',
        mobile && cn('gap-5 px-4 pt-2 pb-8', PHONE_FIELDS),
      )}
      onSubmit={(event) => {
        event.preventDefault()
        if (disabled || pending) return
        const data = new FormData(event.currentTarget)
        run(() => onSubmit(data))
      }}
    >
      {children}
      <span role="status" aria-live="polite" className="sr-only">
        {pending ? progress : ''}
      </span>
    </form>
  )

  if (mobile) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          data-slot="create-dialog"
          showCloseButton={false}
          className={cn(MOBILE_SHEET_CONTENT, className)}
        >
          <SheetBar
            title={title}
            description={description}
            closeLabel={cancelLabel}
            submitLabel={submitLabel}
            submitDisabled={disabled}
            submitPending={pending}
            form={formId}
          />
          <div className="pb-safe min-h-0 flex-1 overflow-y-auto overscroll-contain">{form}</div>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-slot="create-dialog" className={cn('sm:max-w-md', className)}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description ? <DialogDescription>{description}</DialogDescription> : null}
        </DialogHeader>
        {form}
        <DialogFooter>
          <DialogPrimitive.Close asChild>
            <Button variant="outline">{cancelLabel}</Button>
          </DialogPrimitive.Close>
          <Button
            type="submit"
            form={formId}
            disabled={disabled}
            pending={pending}
            pendingLabel={progress}
          >
            {submitLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
