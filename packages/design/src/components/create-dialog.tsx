'use client'

import { ArrowRight } from 'lucide-react'
import * as React from 'react'

import { useMobileState } from '../hooks/use-mobile'
import { pendingLabelFor, useSubmitGuard } from '../hooks/use-submit-guard'
import { cn } from '../lib/cn'
import { MOBILE_SHEET_CONTENT } from '../lib/mobile-chrome'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './alert-dialog'
import { Button } from './button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './dialog'
import { SheetBar } from './sheet-bar'
import { Stepper } from './stepper'

// The "create something" modal of every app (space, account, goal…), as the
// Claude app's "Criar projeto": on phones a full sheet with ✕ on the left, the
// title in the middle and a round ✓ on the right that lights up once the form
// can be sent; labels sit above pill fields. Larger screens get a regular
// dialog with Cancelar / the submit button in the footer. The app supplies the
// fields; the DS owns the chrome and the field looks.

// Phones: pill fields on raised fill, labels above (Claude's create sheet).
// Not in a grouped list: there a field is the value of its row.
const PHONE_FIELDS = cn(
  '[&_[data-slot=input]:not([data-slot=grouped-list]_*)]:h-12 [&_[data-slot=input]:not([data-slot=grouped-list]_*)]:rounded-full [&_[data-slot=input]:not([data-slot=grouped-list]_*)]:bg-sheet-raised [&_[data-slot=input]:not([data-slot=grouped-list]_*)]:px-4 [&_[data-slot=input]:not([data-slot=grouped-list]_*)]:text-base',
  '[&_[data-slot=select-trigger]:not([data-slot=grouped-list]_*)]:h-12 [&_[data-slot=select-trigger]:not([data-slot=grouped-list]_*)]:w-full [&_[data-slot=select-trigger]:not([data-slot=grouped-list]_*)]:rounded-full [&_[data-slot=select-trigger]:not([data-slot=grouped-list]_*)]:bg-sheet-raised [&_[data-slot=select-trigger]:not([data-slot=grouped-list]_*)]:px-4 [&_[data-slot=select-trigger]:not([data-slot=grouped-list]_*)]:text-base',
  '[&_[data-slot=textarea]:not([data-slot=grouped-list]_*)]:bg-sheet-raised [&_[data-slot=textarea]:not([data-slot=grouped-list]_*)]:rounded-3xl [&_[data-slot=textarea]:not([data-slot=grouped-list]_*)]:px-4 [&_[data-slot=textarea]:not([data-slot=grouped-list]_*)]:text-base',
  '[&_[data-slot=field-label]]:text-muted-foreground [&_[data-slot=field-label]]:px-1 [&_[data-slot=field-label]]:text-base [&_[data-slot=field-label]]:font-medium',
  '[&_[data-slot=label]]:text-muted-foreground [&_[data-slot=label]]:px-1 [&_[data-slot=label]]:text-base [&_[data-slot=label]]:font-medium',
  // An input with an addon (R$, a search icon): the group is the pill.
  '[&_[data-slot=input-group]:not([data-slot=grouped-list]_*)]:h-12 [&_[data-slot=input-group]:not([data-slot=grouped-list]_*)]:rounded-full [&_[data-slot=input-group]:not([data-slot=grouped-list]_*)]:bg-sheet-raised [&_[data-slot=input-group]:not([data-slot=grouped-list]_*)]:px-2 [&_[data-slot=input-group]:not([data-slot=grouped-list]_*)_[data-slot=input]:not([data-slot=grouped-list]_*)]:h-auto [&_[data-slot=input-group]:not([data-slot=grouped-list]_*)_[data-slot=input]:not([data-slot=grouped-list]_*)]:bg-transparent',
)

/** `DialogContent` class of a phone sheet: full screen under the status bar. */
export const SHEET_DIALOG_CLASS = MOBILE_SHEET_CONTENT

/**
 * A create flow split in steps (a wizard): the stepper sits under the title,
 * the primary action reads "Continuar" until the last step and Enter moves
 * forward. On phones the ✕ turns into a ← after the first step and the round
 * button shows a → until the last one. The app keeps every step's fields
 * mounted (hiding the inactive ones) so the final submit carries them all.
 */
export type CreateDialogSteps = {
  /** One label per step ("Identidade", "Endereço"…). */
  labels: readonly string[]
  /** Index of the step on screen. */
  active: number
  /** Moves to a step: Continuar, Voltar, ← or a done step in the stepper. */
  onActiveChange: (index: number) => void
  /** The step on screen is complete: enables Continuar. Defaults to `true`. */
  canAdvance?: boolean
  /** Label of the forward action. Defaults to "Continuar". */
  nextLabel?: string
  /** Label of the backward action. Defaults to "Voltar". */
  backLabel?: string
}

/** Copy of the "discard what you typed?" confirmation. */
export type CreateDialogDiscard = {
  title?: string
  description?: React.ReactNode
  /** Defaults to "Descartar". */
  confirmLabel?: string
  /** Defaults to "Continuar editando". */
  cancelLabel?: string
}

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
  /** Splits the form in steps (see `CreateDialogSteps`). */
  steps?: CreateDialogSteps
  /**
   * Something typed would be lost: closing (✕, Cancelar, Esc, a click
   * outside) asks first. Reset it once the submit succeeds.
   */
  dirty?: boolean
  /** Copy of that confirmation. */
  discard?: CreateDialogDiscard
  /**
   * A destructive action of an edit dialog ("Excluir"): a red text button at
   * the start of the footer on larger screens; on phones a row of its own after
   * the form, red and centered, as "Apagar Evento" in Apple's Calendar. Ask for
   * confirmation in `onSelect` when it cannot be undone.
   */
  destructiveAction?: CreateDialogDestructiveAction
  /**
   * What exists already is being read, not edited: "Editar" takes the place of
   * the submit. Leave it out once there is something to save.
   */
  reading?: CreateDialogReading
  /**
   * What ✕ / Cancelar does instead of closing (after asking about what would
   * be lost): back to reading, from an edit started there. Esc and a click
   * outside still close.
   */
  onCancel?: () => void
  /** The fields (`Field` + `FieldLabel` + `Input`/`Select`/`Textarea`…). */
  children: React.ReactNode
  className?: string
}

export type CreateDialogReading = {
  onEdit: () => void
  /** Defaults to "Editar". */
  editLabel?: string
  /** Label of the ✕ / close button while reading. Defaults to "Fechar". */
  closeLabel?: string
}

export type CreateDialogDestructiveAction = {
  /** "Excluir", "Arquivar"… */
  label: string
  /** What it says on phones, where the row stands alone ("Excluir transação"). Defaults to `label`. */
  phoneLabel?: string
  onSelect: () => void
}

// Where a stepped dialog is and what its primary action does there. Without
// steps it is a single final step whose primary action is the submit.
function stepFlow(steps: CreateDialogSteps | undefined, submitLabel: string, canSubmit: boolean) {
  const lastStep = steps ? steps.labels.length - 1 : 0
  const step = steps ? Math.min(Math.max(steps.active, 0), lastStep) : 0
  const onFinalStep = step === lastStep
  const canAdvance = steps?.canAdvance ?? true
  return {
    step,
    onFinalStep,
    canAdvance,
    backLabel: steps?.backLabel ?? 'Voltar',
    primaryLabel: onFinalStep ? submitLabel : (steps?.nextLabel ?? 'Continuar'),
    primaryDisabled: onFinalStep ? !canSubmit : !canAdvance,
    goNext: () => steps?.onActiveChange(step + 1),
    goBack: steps && step > 0 ? () => steps.onActiveChange(step - 1) : undefined,
  }
}

function DiscardConfirm({
  open,
  onOpenChange,
  copy,
  onDiscard,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  copy: CreateDialogDiscard | undefined
  onDiscard: () => void
}) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{copy?.title ?? 'Descartar alterações?'}</AlertDialogTitle>
          <AlertDialogDescription>
            {copy?.description ?? 'O que você preencheu ainda não foi salvo e será perdido.'}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{copy?.cancelLabel ?? 'Continuar editando'}</AlertDialogCancel>
          <AlertDialogAction onClick={onDiscard}>
            {copy?.confirmLabel ?? 'Descartar'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

// The footer's main button: the submit, or "Editar" while reading.
function FooterPrimary({
  formId,
  label,
  disabled,
  pending,
  progress,
  reading,
}: {
  formId: string
  label: string
  disabled: boolean
  pending: boolean
  progress: string
  reading: CreateDialogReading | undefined
}) {
  // Keyed apart: reusing the node would turn it into the submit in the middle
  // of its own click, and the edit would be sent as soon as it started.
  if (reading) {
    return (
      <Button key="edit" type="button" onClick={reading.onEdit}>
        {reading.editLabel ?? 'Editar'}
      </Button>
    )
  }
  return (
    <Button
      key="submit"
      type="submit"
      form={formId}
      disabled={disabled}
      pending={pending}
      pendingLabel={progress}
    >
      {label}
    </Button>
  )
}

function PhoneDestructive({
  action,
  disabled,
}: {
  action: CreateDialogDestructiveAction
  disabled: boolean
}) {
  return (
    <button
      type="button"
      data-slot="create-dialog-destructive"
      disabled={disabled}
      onClick={action.onSelect}
      className="bg-sheet-raised rounded-group text-destructive active:bg-muted focus-visible:bg-muted mt-3 min-h-13 w-full px-4 text-center text-base outline-none disabled:pointer-events-none disabled:opacity-50"
    >
      {action.phoneLabel ?? action.label}
    </button>
  )
}

// The edit starts at its first field, wherever the reading was scrolled to.
function fromTheTop(
  reading: CreateDialogReading | undefined,
  scroller: React.RefObject<HTMLDivElement | null>,
): CreateDialogReading | undefined {
  if (!reading) return undefined
  return {
    ...reading,
    onEdit: () => {
      reading.onEdit()
      scroller.current?.scrollTo?.({ top: 0 })
    },
  }
}

const dismissLabelOf = (reading: CreateDialogReading | undefined, cancelLabel: string) =>
  reading ? (reading.closeLabel ?? 'Fechar') : cancelLabel

// Leaving the dialog: by ✕ / Cancelar (which may go back to reading instead of
// closing) or by closing it. What is unsaved is asked about first.
function useLeave({
  unsaved,
  onOpenChange,
  onCancel,
  reading,
}: {
  unsaved: boolean
  onOpenChange: (open: boolean) => void
  onCancel: (() => void) | undefined
  reading: CreateDialogReading | undefined
}) {
  const [asked, setAsked] = React.useState<(() => void) | null>(null)
  const close = () => onOpenChange(false)
  // `() => way`: a function given to a setter is called, not stored.
  const go = (way: () => void) => (unsaved ? setAsked(() => way) : way())
  return {
    asking: asked !== null,
    stay: () => setAsked(null),
    discard: () => {
      setAsked(null)
      asked?.()
    },
    // The dialog has no trigger inside: it only ever asks to close.
    requestClose: () => go(close),
    requestCancel: () => go((reading ? undefined : onCancel) ?? close),
  }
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
  steps,
  dirty = false,
  discard,
  destructiveAction,
  reading: readingProp,
  onCancel,
  children,
  className,
}: CreateDialogProps) {
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const reading = fromTheTop(readingProp, scrollRef)
  const formId = React.useId()
  const mobile = useMobileState() === true
  const { pending, run } = useSubmitGuard(pendingProp)
  const leave = useLeave({
    unsaved: dirty && !pending,
    onOpenChange,
    onCancel,
    reading,
  })
  const dismissLabel = dismissLabelOf(reading, cancelLabel)
  const progress = pendingLabel ?? pendingLabelFor(submitLabel)

  const flow = stepFlow(steps, submitLabel, canSubmit)
  const { step, onFinalStep, canAdvance, goBack } = flow

  // A new step starts at its top, not where the previous one was scrolled.
  React.useEffect(() => {
    scrollRef.current?.scrollTo?.({ top: 0 })
  }, [step])

  const stepper = steps ? (
    <Stepper
      steps={steps.labels}
      activeIndex={step}
      onStepSelect={steps.onActiveChange}
      className={cn(mobile && 'px-4 pt-2')}
    />
  ) : null

  const form = (
    <form
      id={formId}
      data-slot="create-dialog-form"
      aria-busy={pending || undefined}
      // Steps not on screen are hidden: the browser can't point at their
      // fields, so `canAdvance`/`canSubmit` gate the flow instead.
      noValidate={steps ? true : undefined}
      // One column that may shrink below its content, so wide fields never
      // push the sheet sideways.
      className={cn(
        'grid grid-cols-[minmax(0,1fr)] gap-4',
        mobile && cn('gap-5 px-4 pt-2 pb-8', PHONE_FIELDS),
      )}
      onSubmit={(event) => {
        event.preventDefault()
        if (pending) return
        if (!onFinalStep) {
          if (canAdvance) flow.goNext()
          return
        }
        if (!canSubmit || reading) return
        const data = new FormData(event.currentTarget)
        run(() => onSubmit(data))
      }}
    >
      {children}
      {mobile && destructiveAction ? (
        <PhoneDestructive action={destructiveAction} disabled={pending} />
      ) : null}
      <span role="status" aria-live="polite" className="sr-only">
        {pending ? progress : ''}
      </span>
    </form>
  )

  const discardDialog = (
    <DiscardConfirm
      open={leave.asking}
      onOpenChange={leave.stay}
      copy={discard}
      onDiscard={leave.discard}
    />
  )

  if (mobile) {
    return (
      <>
        <Dialog open={open} onOpenChange={leave.requestClose}>
          <DialogContent
            data-slot="create-dialog"
            showCloseButton={false}
            className={cn(MOBILE_SHEET_CONTENT, className)}
          >
            <SheetBar
              title={title}
              description={description}
              closeLabel={dismissLabel}
              onClose={leave.requestCancel}
              reading={reading}
              onBack={goBack}
              backLabel={flow.backLabel}
              submitLabel={flow.primaryLabel}
              submitDisabled={flow.primaryDisabled}
              submitPending={pending}
              submitIcon={onFinalStep ? undefined : <ArrowRight aria-hidden />}
              form={formId}
            />
            <div
              ref={scrollRef}
              className="pb-safe min-h-0 flex-1 overflow-y-auto overscroll-contain"
            >
              {stepper}
              {form}
            </div>
          </DialogContent>
        </Dialog>
        {discardDialog}
      </>
    )
  }

  return (
    <>
      <Dialog open={open} onOpenChange={leave.requestClose}>
        <DialogContent
          ref={scrollRef}
          data-slot="create-dialog"
          className={cn('sm:max-w-md', className)}
        >
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            {description ? <DialogDescription>{description}</DialogDescription> : null}
          </DialogHeader>
          {stepper}
          {form}
          {/* In reach however long the form is, when the dialog scrolls. */}
          <DialogFooter className="bg-popover sticky -bottom-4 z-10">
            {destructiveAction ? (
              <Button
                variant="ghost"
                data-slot="create-dialog-destructive"
                className="text-destructive hover:text-destructive sm:mr-auto"
                disabled={pending}
                onClick={destructiveAction.onSelect}
              >
                {destructiveAction.label}
              </Button>
            ) : null}
            {goBack ? (
              <Button
                variant="ghost"
                className={cn(!destructiveAction && 'sm:mr-auto')}
                onClick={goBack}
              >
                {flow.backLabel}
              </Button>
            ) : null}
            <Button variant="outline" onClick={leave.requestCancel}>
              {dismissLabel}
            </Button>
            <FooterPrimary
              formId={formId}
              label={flow.primaryLabel}
              disabled={flow.primaryDisabled}
              pending={pending}
              progress={progress}
              reading={reading}
            />
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {discardDialog}
    </>
  )
}
