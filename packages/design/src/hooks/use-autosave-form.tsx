'use client'

import { Check } from 'lucide-react'
import * as React from 'react'
import { toast } from 'sonner'

import { AppBarActions, AppBarButton } from '../components/app-bar'
import { cn } from '../lib/cn'
import { useIsMobile } from './use-mobile'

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
 * Settings fields as in the Claude app. Larger screens save by themselves — a
 * text field when it loses focus or on Enter, Escape undoes the edit, a
 * select/switch on change (call `saveSoon`). Phones save only from the ✓ on
 * the settings bar (render `saveAction` inside the section): it starts
 * disabled, lights up once something changed, and leaving the section (back)
 * discards the draft. Nothing is sent when nothing changed; an invalid form (a
 * required field left empty) goes back to the saved values. Spread
 * `formProps` on the `<form>` and give its fields `defaultValue`s.
 */
export function useAutosaveForm({ submit, successMessage, onSaved }: AutosaveFormOptions) {
  const formRef = React.useRef<HTMLFormElement>(null)
  const saved = React.useRef<string | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const [pending, startTransition] = React.useTransition()
  const [dirty, setDirty] = React.useState(false)
  const formId = React.useId()
  const mobile = useIsMobile()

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
      setDirty(false)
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

  const markDirty = () => {
    const form = formRef.current
    if (form) setDirty(snapshot(form) !== saved.current)
  }

  return {
    /** The last save's error, for the row's description. */
    error,
    pending,
    /** Phones: something changed since the last save (the ✓ is lit). */
    dirty,
    /** Saves after the current event (for selects, switches, pickers); phones only mark the draft. */
    saveSoon: () => {
      setTimeout(mobile ? markDirty : save, 0)
    },
    /** Phones: the ✓ on the settings bar that saves the section; null elsewhere. */
    saveAction: mobile ? (
      <AppBarActions>
        <AppBarButton
          type="submit"
          form={formId}
          aria-label="Salvar"
          disabled={!dirty || pending}
          className={cn(
            'disabled:pointer-events-none disabled:opacity-50',
            dirty &&
              !pending &&
              // The pill clears its buttons' fill: the lit one needs its own there too.
              'bg-primary text-primary-foreground hover:bg-primary/90 in-data-[slot=app-bar-actions]:bg-primary in-data-[slot=app-bar-actions]:hover:bg-primary/90 border-transparent',
          )}
        >
          <Check />
        </AppBarButton>
      </AppBarActions>
    ) : null,
    formProps: {
      ref: formRef,
      id: formId,
      onBlur: mobile ? undefined : save,
      onInput: mobile ? markDirty : undefined,
      onChange: mobile ? markDirty : undefined,
      onKeyDown,
      onSubmit: (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        save()
      },
    },
  }
}
