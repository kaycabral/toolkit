'use client'

import { Dialog as DialogPrimitive } from 'radix-ui'
import type * as React from 'react'

import { cn } from '../lib/cn'

type ActionSheetAction = {
  label: React.ReactNode
  onSelect: () => void
  icon?: React.ReactNode
  /** Red row ("Excluir"). */
  destructive?: boolean
  disabled?: boolean
}

type ActionSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Short heading over the actions; also the dialog's accessible name. */
  title: React.ReactNode
  /** Muted line under the title. */
  description?: React.ReactNode
  actions: readonly ActionSheetAction[]
  /** Label of the separate dismiss row. */
  cancelLabel?: string
  className?: string
}

const CARD = 'bg-sheet-raised rounded-sheet overflow-hidden'
const ROW =
  'active:bg-muted hover:bg-muted/50 focus-visible:bg-muted flex min-h-14 w-full cursor-pointer items-center justify-center gap-3 px-4 text-base outline-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-5'

/**
 * iOS action sheet: a short list of actions rising from the bottom, with the
 * cancel row apart. Picking an action closes it before calling `onSelect`.
 * Works on any screen; on `md+` it stays a bottom card capped in width.
 */
function ActionSheet({
  open,
  onOpenChange,
  title,
  description,
  actions,
  cancelLabel = 'Cancelar',
  className,
}: ActionSheetProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 fixed inset-0 z-(--z-overlay) bg-black/40" />
        <DialogPrimitive.Content
          data-slot="action-sheet"
          className={cn(
            'data-open:animate-in data-open:slide-in-from-bottom-10 data-closed:animate-out data-closed:slide-out-to-bottom-10 fixed inset-x-0 bottom-0 z-(--z-modal) mx-auto grid w-full max-w-md gap-2 px-2 pb-[calc(env(safe-area-inset-bottom,0px)+0.5rem)] outline-none',
            className,
          )}
        >
          <div className={CARD}>
            <div className="grid gap-0.5 px-4 py-3 text-center">
              <DialogPrimitive.Title className="text-muted-foreground font-sans text-sm font-medium">
                {title}
              </DialogPrimitive.Title>
              {description ? (
                <DialogPrimitive.Description className="text-muted-foreground text-xs">
                  {description}
                </DialogPrimitive.Description>
              ) : null}
            </div>
            <ul>
              {actions.map((action, index) => (
                <li key={index} className="border-border border-t">
                  <button
                    type="button"
                    data-slot="action-sheet-action"
                    disabled={action.disabled}
                    onClick={() => {
                      onOpenChange(false)
                      action.onSelect()
                    }}
                    className={cn(ROW, action.destructive && 'text-destructive')}
                  >
                    {action.icon}
                    {action.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <DialogPrimitive.Close
            data-slot="action-sheet-cancel"
            className={cn(CARD, ROW, 'font-semibold')}
          >
            {cancelLabel}
          </DialogPrimitive.Close>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

export { ActionSheet, type ActionSheetAction, type ActionSheetProps }
