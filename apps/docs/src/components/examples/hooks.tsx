'use client'

import {
  Input,
  SettingsGroup,
  SettingsItem,
  Toaster,
  useAutosaveForm,
  useElementSize,
  useIsMobile,
  type AutosaveResult,
} from '@cbrl/design'

export function ElementSizeExample() {
  const [ref, { width, height }] = useElementSize()
  return (
    <div
      ref={ref}
      className="bg-sunken text-ui w-full resize-x overflow-auto rounded-lg border p-4"
    >
      <p className="text-muted-foreground">Arraste o canto para redimensionar.</p>
      <p className="font-medium tabular-nums">
        {Math.round(width)} × {Math.round(height)} px — {width > 480 ? 'largo' : 'estreito'}
      </p>
    </div>
  )
}

export function IsMobileExample() {
  const mobile = useIsMobile()
  return (
    <p className="text-ui">
      <code>useIsMobile()</code> → <strong>{String(mobile)}</strong>
    </p>
  )
}

async function fakeSave(data: FormData): Promise<AutosaveResult> {
  await new Promise((resolve) => setTimeout(resolve, 400))
  const name = data.get('name')
  if (typeof name === 'string' && name.trim().length < 2) {
    return { ok: false, error: 'Use pelo menos 2 letras.' }
  }
  return { ok: true }
}

export function AutosaveExample() {
  const { formProps, error, pending } = useAutosaveForm({
    submit: fakeSave,
    successMessage: 'Perfil atualizado.',
  })
  return (
    <form {...formProps} className="w-full">
      <SettingsGroup title="Perfil">
        <SettingsItem
          label="Nome"
          htmlFor="autosave-name"
          description={error ?? (pending ? 'Salvando…' : 'Salva ao sair do campo ou com Enter.')}
        >
          <Input id="autosave-name" name="name" defaultValue="Ada Lovelace" required />
        </SettingsItem>
      </SettingsGroup>
      <Toaster />
    </form>
  )
}
