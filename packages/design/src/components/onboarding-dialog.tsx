'use client'

import type * as React from 'react'

import { cn } from '../lib/cn'
import { Button } from './button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from './dialog'

type OnboardingDialogProps = {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** Full-bleed artwork on top of the dialog (Claude's meetings intro). */
  hero?: React.ReactNode
  /** Small artwork above the title (a line drawing), inside the padding. */
  illustration?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  /** Body between the copy and the CTA, e.g. `SetupRow`s. */
  children?: React.ReactNode
  /** The full-width call to action ("Continuar"). */
  cta: { label: React.ReactNode; onSelect: () => void; disabled?: boolean }
  /** Progress dots for a multi-step flow: `current` is zero-based. */
  steps?: { count: number; current: number; label?: string }
  /** Shows the corner close button. Off by default: the CTA moves the flow on. */
  showCloseButton?: boolean
  closeLabel?: string
  className?: string
}

/**
 * Feature intro / setup dialog, as Claude's meetings onboarding: an
 * illustrated hero, a display title, short copy, optional body (setup rows)
 * and one full-width CTA, with optional step dots.
 */
function OnboardingDialog({
  open,
  onOpenChange,
  hero,
  illustration,
  title,
  description,
  children,
  cta,
  steps,
  showCloseButton = false,
  closeLabel,
  className,
}: OnboardingDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        data-slot="onboarding-dialog"
        showCloseButton={showCloseButton}
        closeLabel={closeLabel}
        {...(description ? {} : { 'aria-describedby': undefined })}
        className={cn('gap-0 overflow-hidden p-0 sm:max-w-md', className)}
      >
        {hero ? (
          <div
            data-slot="onboarding-dialog-hero"
            className="bg-sunken aspect-[16/9] w-full overflow-hidden"
          >
            {hero}
          </div>
        ) : null}
        <div className="flex flex-col gap-4 p-4">
          {illustration ? (
            <div
              data-slot="onboarding-dialog-illustration"
              className="text-foreground [&_svg]:size-16"
            >
              {illustration}
            </div>
          ) : null}
          <div className="flex flex-col gap-1.5">
            <DialogTitle className="font-display text-title font-semibold tracking-tight">
              {title}
            </DialogTitle>
            {description ? (
              <DialogDescription className="text-muted-foreground text-body">
                {description}
              </DialogDescription>
            ) : null}
          </div>
          {children ? <div className="flex flex-col gap-2">{children}</div> : null}
          {steps ? <StepDots {...steps} /> : null}
          <Button size="lg" className="w-full" disabled={cta.disabled} onClick={cta.onSelect}>
            {cta.label}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function StepDots({ count, current, label }: { count: number; current: number; label?: string }) {
  return (
    <div
      role="img"
      aria-label={label ?? `Etapa ${current + 1} de ${count}`}
      className="flex items-center justify-center gap-1.5"
    >
      {Array.from({ length: count }, (_, index) => (
        <span
          key={index}
          className={cn(
            'size-1.5 rounded-full transition-colors duration-150',
            index === current ? 'bg-foreground' : 'bg-muted-foreground/30',
          )}
        />
      ))}
    </div>
  )
}

type SetupRowProps = Omit<React.ComponentProps<'div'>, 'title'> & {
  icon?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  /** End side: a "Conectar" button, a select, a check. */
  action?: React.ReactNode
}

/** One step of a setup dialog: icon tile, title (+ description), action at the end. */
function SetupRow({ icon, title, description, action, className, ...props }: SetupRowProps) {
  return (
    <div
      data-slot="setup-row"
      className={cn('bg-muted/60 flex items-center gap-3 rounded-lg p-3', className)}
      {...props}
    >
      {icon ? (
        <span className="bg-background text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-md [&_svg]:size-4">
          {icon}
        </span>
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="text-ui font-medium">{title}</span>
        {description ? <span className="text-muted-foreground text-sm">{description}</span> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}

export { OnboardingDialog, SetupRow, type OnboardingDialogProps, type SetupRowProps }
