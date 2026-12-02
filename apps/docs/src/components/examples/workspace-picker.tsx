'use client'

import { Button, WorkspacePicker } from '@cbrl/design'
import { Building2, User } from 'lucide-react'
import { useState } from 'react'

const ITEMS = [
  { id: 'pessoal', name: 'Ada Lovelace', kind: 'Pessoal', icon: User },
  { id: 'acme', name: 'Acme Ltda.', kind: 'Equipe', icon: Building2 },
]

export function WorkspacePickerExample() {
  const [chosen, setChosen] = useState<string | null>(null)

  return (
    <div className="not-prose border-border-subtle relative my-6 h-[560px] overflow-hidden rounded-xl border">
      <WorkspacePicker
        brand="Acme"
        title={chosen ? `Entrando em ${chosen}…` : 'Escolha uma organização'}
        items={ITEMS}
        onSelect={(id) => setChosen(ITEMS.find((item) => item.id === id)?.name ?? id)}
        footer={
          <Button variant="link" onClick={() => setChosen(null)}>
            Usar outro e-mail
          </Button>
        }
      />
    </div>
  )
}
