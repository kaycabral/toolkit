'use client'

import type * as React from 'react'

import { useMobileState } from '../hooks/use-mobile'
import { cn } from '../lib/cn'
import { SHEET_DIALOG_CLASS } from './create-dialog'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './dialog'
import { SheetBar } from './sheet-bar'

/*
 * Dialogs that aren't a single "create" submit (an invite that hands out a
 * link, a big appointment editor) and routed editors, shaped like the Claude
 * app on phones: a full sheet under the status bar with the ✕ / title / ✓
 * bar. Larger screens keep a regular dialog, or the page inline.
 */

type SheetSubmit = {
  /** Accessible name of the ✓ (phones) — the dialog's own form submit. */
  label: string
  disabled?: boolean
  /** A submit in flight: the ✓ shows a spinner and stays disabled. */
  pending?: boolean
  /** Id of the form the ✓ submits — the bar sits outside the content, so pass it. */
  form?: string
}

/**
 * Drop-in for `DialogContent`: on phones a sheet with the `SheetBar` (✕ closes
 * the dialog; an optional ✓ submits the form named by `submit.form`), on
 * larger screens the usual dialog with its title.
 */
export function SheetDialogContent({
  title,
  description,
  submit,
  actions,
  className,
  children,
}: {
  title: React.ReactNode
  description?: React.ReactNode
  submit?: SheetSubmit
  /** Phones: icon buttons on the bar before the ✓. */
  actions?: React.ReactNode
  className?: string
  children: React.ReactNode
}) {
  const mobile = useMobileState() === true
  if (mobile) {
    return (
      <DialogContent showCloseButton={false} className={cn(SHEET_DIALOG_CLASS, className)}>
        <SheetBar
          title={title}
          description={description}
          submitLabel={submit?.label}
          submitDisabled={submit?.disabled}
          submitPending={submit?.pending}
          form={submit?.form}
          actions={actions}
        />
        <div className="pb-safe grid min-h-0 flex-1 content-start gap-5 overflow-y-auto overscroll-contain px-4 pt-2 pb-8">
          {children}
        </div>
      </DialogContent>
    )
  }
  return (
    <DialogContent className={className}>
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        {description ? <DialogDescription>{description}</DialogDescription> : null}
      </DialogHeader>
      {children}
    </DialogContent>
  )
}

/**
 * An editor with a route of its own (`/plans/new`, `/imoveis/[id]/editar`):
 * phones open it as a full sheet over the list, with ✕ calling `onClose`
 * (usually the router's back) and the ✓ submitting the editor's form; larger
 * screens render the page as is. The route stays deep-linkable.
 */
export function RoutedEditorSheet({
  title,
  onClose,
  submit,
  actions,
  closeLabel = 'Fechar',
  children,
}: {
  title: React.ReactNode
  onClose: () => void
  submit?: SheetSubmit
  actions?: React.ReactNode
  closeLabel?: string
  children: React.ReactNode
}) {
  const mobile = useMobileState() === true
  if (!mobile) return <>{children}</>
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent showCloseButton={false} className={SHEET_DIALOG_CLASS}>
        <SheetBar
          title={title}
          closeLabel={closeLabel}
          onClose={onClose}
          submitLabel={submit?.label}
          submitDisabled={submit?.disabled}
          submitPending={submit?.pending}
          form={submit?.form}
          actions={actions}
        />
        <div
          data-slot="routed-editor-sheet-body"
          className="pb-safe min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-2 pb-8"
        >
          {children}
        </div>
      </DialogContent>
    </Dialog>
  )
}
