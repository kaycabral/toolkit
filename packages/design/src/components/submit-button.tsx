'use client'

import type * as React from 'react'
import { useFormStatus } from 'react-dom'

import { pendingLabelFor } from '../hooks/use-submit-guard'
import { Button } from './button'

/**
 * The submit of a `<form action={serverAction}>`: reads the form's status, so
 * while the action runs it shows the spinner with a progress label and stays
 * disabled (a second tap or Enter can't send it again). `pending` adds an
 * outside source (a transition), `pendingLabel` overrides "Salvando…".
 */
export function SubmitButton({
  pending = false,
  pendingLabel,
  children,
  ...props
}: Omit<React.ComponentProps<typeof Button>, 'type' | 'asChild'>) {
  const status = useFormStatus()
  const busy = pending || status.pending
  return (
    <Button
      type="submit"
      pending={busy}
      pendingLabel={
        pendingLabel ?? pendingLabelFor(typeof children === 'string' ? children : undefined)
      }
      {...props}
    >
      {children}
    </Button>
  )
}
