'use client'

import * as React from 'react'

/**
 * Guards a submit against re-entry: while a run is in flight (its promise
 * hasn't settled, or `external` pending is on) further calls are ignored, so
 * double taps, a second Enter or a slow network never send the request twice.
 * The ref holds the guard even before React re-renders; `pending` drives the
 * button's spinner.
 */
export function useSubmitGuard(external = false) {
  const inFlight = React.useRef(false)
  const [running, setRunning] = React.useState(false)

  const run = React.useCallback(
    (fn: () => unknown): boolean => {
      if (inFlight.current || external) return false
      const result = fn()
      if (result instanceof Promise) {
        inFlight.current = true
        setRunning(true)
        void result
          .catch(() => undefined)
          .finally(() => {
            inFlight.current = false
            setRunning(false)
          })
      }
      return true
    },
    [external],
  )

  return { pending: external || running, run }
}

const PROGRESS: Record<string, string> = {
  Criar: 'Criando…',
  Salvar: 'Salvando…',
  Enviar: 'Enviando…',
  Adicionar: 'Adicionando…',
  Excluir: 'Excluindo…',
  Remover: 'Removendo…',
  Confirmar: 'Confirmando…',
  Convidar: 'Convidando…',
  Cancelar: 'Cancelando…',
  Fechar: 'Fechando…',
  Arquivar: 'Arquivando…',
}

/** Progress label for a submit label: "Criar conta" → "Criando…"; else "Salvando…". */
export function pendingLabelFor(label: string | undefined): string {
  const word = label?.trim().split(/\s+/)[0]
  return (word && PROGRESS[word]) || 'Salvando…'
}
