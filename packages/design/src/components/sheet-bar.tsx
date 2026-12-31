'use client'

import { ArrowLeft, Check, X } from 'lucide-react'
import { Dialog as DialogPrimitive } from 'radix-ui'
import type * as React from 'react'

import { useThemeRepaintKey } from '../hooks/use-theme-repaint-key'
import { cn } from '../lib/cn'
import { MOBILE_BAR_ROW, MOBILE_ROUND_BUTTON, MOBILE_SHEET_BAR } from '../lib/mobile-chrome'
import { DialogDescription, DialogTitle } from './dialog'
import { Spinner } from './spinner'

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
  reading,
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
  /** The sheet is being read: a text button that starts the edit, in the ✓'s place. */
  reading?: { onEdit: () => void; editLabel?: string }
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
        {reading ? (
          <button
            type="button"
            onClick={reading.onEdit}
            className={cn(MOBILE_ROUND_BUTTON, 'w-auto px-4 text-base font-medium')}
          >
            {reading.editLabel ?? 'Editar'}
          </button>
        ) : null}
        {submitLabel && !reading ? (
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
