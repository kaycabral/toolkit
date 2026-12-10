'use client'

import { ArrowLeft, ArrowRight, Check, Trash2, X } from 'lucide-react'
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
import { Spinner } from './spinner'
import { Stepper } from './stepper'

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
  onBack,
  backLabel = 'Voltar',
  submitLabel,
  submitDisabled = false,
  submitPending = false,
  form,
  submitIcon,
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
  /** Turns the ✕ into a ← that runs this (a step back in a stepped sheet). */
  onBack?: () => void
  /** Accessible name of the ←. Defaults to "Voltar". */
  backLabel?: string
  /** Accessible name of the ✓; no ✓ without it. */
  submitLabel?: string
  submitDisabled?: boolean
  /** A submit in flight: the ✓ turns into a spinner and stays disabled. */
  submitPending?: boolean
  /** Id of the form the ✓ submits (else the form around the bar). */
  form?: string
  /** Icon of the round submit (a → to go to the next step). Defaults to ✓. */
  submitIcon?: React.ReactNode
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
      <LeadingButton
        closeLabel={closeLabel}
        onClose={onClose}
        backLabel={backLabel}
        onBack={onBack}
      />
      {/* Centered over the bar; with extra icon buttons there is no room on
          both sides, so the title takes the space between them instead of
          sliding under them. */}
      <DialogTitle
        className={cn(
          'pointer-events-none truncate text-center text-base font-semibold',
          actions ? 'min-w-0 flex-1' : 'absolute inset-x-20',
        )}
      >
        {title}
      </DialogTitle>
      {description ? (
        <DialogDescription className="sr-only">{description}</DialogDescription>
      ) : null}
      <div className="ml-auto flex shrink-0 items-center gap-2">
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
            {submitPending ? <Spinner /> : (submitIcon ?? <Check aria-hidden />)}
          </button>
        ) : null}
      </div>
    </div>
  )
}

// The left button of a SheetBar: ← when there is a step to go back to, else ✕.
function LeadingButton({
  closeLabel,
  onClose,
  backLabel,
  onBack,
}: {
  closeLabel: string
  onClose?: () => void
  backLabel: string
  onBack?: () => void
}) {
  if (onBack) {
    return (
      <button type="button" aria-label={backLabel} className={MOBILE_ROUND_BUTTON} onClick={onBack}>
        <ArrowLeft aria-hidden />
      </button>
    )
  }
  if (onClose) {
    return (
      <button
        type="button"
        aria-label={closeLabel}
        className={MOBILE_ROUND_BUTTON}
        onClick={onClose}
      >
        <X aria-hidden />
      </button>
    )
  }
  return (
    <DialogPrimitive.Close aria-label={closeLabel} className={MOBILE_ROUND_BUTTON}>
      <X aria-hidden />
    </DialogPrimitive.Close>
  )
}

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
   * the start of the footer on larger screens, a red trash icon before the ✓
   * on phones. Ask for confirmation in `onSelect` when it cannot be undone.
   */
  destructiveAction?: CreateDialogDestructiveAction
  /** The fields (`Field` + `FieldLabel` + `Input`/`Select`/`Textarea`…). */
  children: React.ReactNode
  className?: string
}

export type CreateDialogDestructiveAction = {
  /** "Excluir", "Arquivar"… (also the trash icon's accessible name on phones). */
  label: string
  onSelect: () => void
  /** Phone icon; defaults to a trash can. */
  icon?: React.ReactNode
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
  children,
  className,
}: CreateDialogProps) {
  const formId = React.useId()
  const mobile = useMobileState() === true
  const { pending, run } = useSubmitGuard(pendingProp)
  const [confirmingDiscard, setConfirmingDiscard] = React.useState(false)
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const progress = pendingLabel ?? pendingLabelFor(submitLabel)

  const flow = stepFlow(steps, submitLabel, canSubmit)
  const { step, onFinalStep, canAdvance, goBack } = flow

  // A new step starts at its top, not where the previous one was scrolled.
  React.useEffect(() => {
    scrollRef.current?.scrollTo?.({ top: 0 })
  }, [step])

  function requestOpenChange(next: boolean) {
    if (!next && dirty && !pending) {
      setConfirmingDiscard(true)
      return
    }
    onOpenChange(next)
  }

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
        if (!canSubmit) return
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

  const discardDialog = (
    <DiscardConfirm
      open={confirmingDiscard}
      onOpenChange={setConfirmingDiscard}
      copy={discard}
      onDiscard={() => {
        setConfirmingDiscard(false)
        onOpenChange(false)
      }}
    />
  )

  if (mobile) {
    return (
      <>
        <Dialog open={open} onOpenChange={requestOpenChange}>
          <DialogContent
            data-slot="create-dialog"
            showCloseButton={false}
            className={cn(MOBILE_SHEET_CONTENT, className)}
          >
            <SheetBar
              title={title}
              description={description}
              closeLabel={cancelLabel}
              onClose={() => requestOpenChange(false)}
              onBack={goBack}
              backLabel={flow.backLabel}
              submitLabel={flow.primaryLabel}
              submitDisabled={flow.primaryDisabled}
              submitPending={pending}
              submitIcon={onFinalStep ? undefined : <ArrowRight aria-hidden />}
              form={formId}
              actions={
                destructiveAction ? (
                  <button
                    type="button"
                    data-slot="create-dialog-destructive"
                    aria-label={destructiveAction.label}
                    disabled={pending}
                    onClick={destructiveAction.onSelect}
                    className={cn(
                      MOBILE_ROUND_BUTTON,
                      'text-destructive disabled:pointer-events-none disabled:opacity-50',
                    )}
                  >
                    {destructiveAction.icon ?? <Trash2 aria-hidden />}
                  </button>
                ) : undefined
              }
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
      <Dialog open={open} onOpenChange={requestOpenChange}>
        <DialogContent data-slot="create-dialog" className={cn('sm:max-w-md', className)}>
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            {description ? <DialogDescription>{description}</DialogDescription> : null}
          </DialogHeader>
          {stepper}
          {form}
          <DialogFooter>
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
            <Button variant="outline" onClick={() => requestOpenChange(false)}>
              {cancelLabel}
            </Button>
            <Button
              type="submit"
              form={formId}
              disabled={flow.primaryDisabled}
              pending={pending}
              pendingLabel={progress}
            >
              {flow.primaryLabel}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {discardDialog}
    </>
  )
}
