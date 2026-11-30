'use client'

import * as React from 'react'
import { toast } from 'sonner'

export type AutosaveResult = { ok: true } | { ok: false; error: string }

export type AutosaveFormOptions = {
  /** Persists the form (e.g. a server action); `ok: false` keeps the field dirty and shows `error`. */
  submit: (formData: FormData) => Promise<AutosaveResult>
  /** Short confirmation toast after a save ("Negócio atualizado."). */
  successMessage: string
  /** After a successful save (e.g. the router's refresh). */
  onSaved?: () => void
}

function snapshot(form: HTMLFormElement): string {
  return JSON.stringify(Array.from(new FormData(form).entries()))
}

/** A text field holding an edit not saved yet (Escape undoes it). */
export function isDirtyField(element: Element | null): boolean {
  return (
    (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) &&
    element.value !== element.defaultValue
  )
}

/**
 * Settings fields that save themselves, as in the Claude app — no "Salvar"
 * button: a text field saves when it loses focus or on Enter, Escape undoes
 * the edit, a select/switch saves on change (call `saveSoon`). Nothing is
 * sent when nothing changed; an invalid form (a required field left empty)
 * goes back to the saved values. Spread `formProps` on the `<form>` and give
 * its fields `defaultValue`s.
 */
export function useAutosaveForm({ submit, successMessage, onSaved }: AutosaveFormOptions) {
  const formRef = React.useRef<HTMLFormElement>(null)
  const saved = React.useRef<string | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const [pending, startTransition] = React.useTransition()

  React.useEffect(() => {
    if (formRef.current && saved.current === null) saved.current = snapshot(formRef.current)
  }, [])

  const save = () => {
    const form = formRef.current
    if (!form) return
    if (!form.checkValidity()) {
      form.reset()
      return
    }
    const current = snapshot(form)
    const previous = saved.current
    if (current === previous) return
    saved.current = current
    startTransition(async () => {
      const result = await submit(new FormData(form))
      if (!result.ok) {
        saved.current = previous
        setError(result.error)
        return
      }
      setError(null)
      toast.success(successMessage)
      onSaved?.()
    })
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLFormElement>) => {
    const target = event.target
    if (event.key === 'Enter' && target instanceof HTMLInputElement) {
      event.preventDefault()
      target.blur()
    }
    if (
      event.key === 'Escape' &&
      (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) &&
      target.value !== target.defaultValue
    ) {
      event.preventDefault()
      target.value = target.defaultValue
    }
  }

  return {
    /** The last save's error, for the row's description. */
    error,
    pending,
    /** Saves after the current event (for selects, switches, pickers). */
    saveSoon: () => {
      setTimeout(save, 0)
    },
    formProps: {
      ref: formRef,
      onBlur: save,
      onKeyDown,
      onSubmit: (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        save()
      },
    },
  }
}
